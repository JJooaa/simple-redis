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
