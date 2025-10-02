type KvStoreValue =
  | { type: "string"; value: string; expiresAt?: number }
  | { type: "list"; value: string[]; expiresAt?: number };

const kvStore = new Map<string, KvStoreValue>();

export const getEntry = (key: string) => {
  let entry = kvStore.get(key);
  
  if (!entry || entry.type !== "string") return;

  if (entry.expiresAt && entry.expiresAt < Date.now()) {
    deleteEntry(key);
    return;
  }

  return entry;
};

export const getListEntry = (key: string, startIdx: string, endIdx: string) => {
  let entry = kvStore.get(key);

  // If the list doesn't exist, an empty array is returned.
  if (!entry || entry.type !== "list") return [];

  // If the start index is greater than or equal to the list's length, an empty array is returned.
  if (Number(startIdx) >= entry.value.length) return [];

  // If the stop index is greater than or equal to the list's length,
  // the stop index is treated as the last element.
  if (Number(endIdx) >= entry.value.length)
    return entry.value.slice(Number(startIdx), entry.value.length);

  // If the start index is greater than the stop index, an empty array is returned.
  if (Number(startIdx) > Number(endIdx)) return [];

  return entry.value.slice(Number(startIdx), Number(endIdx) + 1);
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
// - RPUSH should allow multiple values
// - RPUSH should give the client proper error messages
// - RPUSH should only be allowed to modify an existing entry if type === "list"
export const rPushEntry = (key: string, values: string[]) => {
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

  const newList = [...entry.value, ...values];

  kvStore.set(key, {
    type: "list",
    value: newList,
  });

  return newList.length;
};

export const deleteEntry = (key: string) => {
  return kvStore.delete(key);
};
