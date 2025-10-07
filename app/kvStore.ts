type KvStoreValue =
  | { type: "string"; value: string; expiresAt?: number }
  | { type: "list"; value: string[]; expiresAt?: number };

export const kvStore = new Map<string, KvStoreValue>();

export const getEntry = (key: string) => {
  let entry = kvStore.get(key);

  if (!entry) return;

  if (entry.expiresAt && entry.expiresAt < Date.now()) {
    deleteEntry(key);
    return;
  }

  return entry;
};

// [ 0    1    2    3    4 ]
// ["a", "b", "c", "d", "e"]
// [-5   -4   -3   -2   -1 ]
export const getListEntry = (key: string, startIdx: string, endIdx: string) => {
  const entry = getEntry(key);
  let start = Number(startIdx);
  let end = Number(endIdx);

  // If the list doesn't exist, an empty array is returned.
  if (!entry || entry.type !== "list") return [];

  if (start < 0) start += entry.value.length; // convert to positive
  if (start < 0) start = 0; // if its longer than the list set to 0

  if (end < 0) end += entry.value.length; // convert to positive
  if (end >= 0) end += 1; // On positive, add 1 for inclusive index

  return entry.value.slice(start, end);
};

// TODO:
// - SET should only be allowed to modify an existing entry if type === "string"
export const setEntry = (
  key: string,
  value: string,
  option?: string,
  optionValue?: string
) => {
  let expirity: number | undefined;

  if (option && optionValue) {
    // EX = seconds
    if (option.toUpperCase() === "EX") {
      expirity = Date.now() + Number(optionValue) * 1000;
    }
    // PX = milliseconds
    if (option.toUpperCase() === "PX") {
      expirity = Date.now() + Number(optionValue);
    }
  }

  return kvStore.set(key, {
    type: "string",
    value,
    expiresAt: expirity,
  });
};

// TODO:
// - RPUSH should give the client proper error messages
// - RPUSH should only be allowed to modify an existing entry if type === "list"
export const pushEntry = (
  key: string,
  values: string[],
  action: "prepend" | "append"
) => {
  const entry = getEntry(key);

  if (!entry) {
    kvStore.set(key, {
      type: "list",
      value: [...values],
    });

    return values.length;
  }

  // TODO: handle properly for WRONGTYPE
  if (entry.type === "string") {
    return;
  }

  const newList =
    action === "append"
      ? [...entry.value, ...values]
      : [...values.reverse(), ...entry.value]; // OK, Redis?

  kvStore.set(key, {
    type: "list",
    value: newList,
  });

  return newList.length;
};

/**
 * Removes the first element in a list & returns it.
 */
export const popEntry = (key: string, elements?: string) => {
  const entry = getEntry(key);

  // We should handle: doesn't exist & WRONGTYPE error...
  if (!entry || entry.type !== "list") return;

  let currentList = entry.value;

  // LPOP expects a return of array of elements which were removed
  let removed;
  if (elements) {
    const newList = currentList.slice(Number(elements));
    removed = currentList.filter((i) => !newList.includes(i));
    currentList = newList;
  } else {
    removed = currentList.shift(); // shift modifies the original array
  }

  kvStore.set(key, {
    type: "list",
    value: currentList,
  });

  return removed;
};

export const deleteEntry = (key: string) => {
  return kvStore.delete(key);
};
