type KvStoreValue =
  | { type: "string"; value: string; expiresAt?: number }
  | { type: "list"; value: string[]; expiresAt?: number };

const kvStore = new Map<string, KvStoreValue>();

export const getEntry = (key: string) => {
  let value = kvStore.get(key);

  if (!value) return undefined;

  if (value.expiresAt && value.expiresAt < Date.now()) {
    deleteEntry(key);
    return undefined;
  }

  return value;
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
export const rPushEntry = (key: string, value: string) => {
  const entry = getEntry(key);

  if (!entry) {
    kvStore.set(key, {
      type: "list",
      value: [value],
    });

    return 1; // returns "length" of the array
  }

  if (entry.type === "string") {
    return;
  }

  const newList = [...entry.value, value];

  kvStore.set(key, {
    type: "list",
    value: newList,
  });

  return newList.length;
};

export const deleteEntry = (key: string) => {
  return kvStore.delete(key);
};
