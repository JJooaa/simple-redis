type KvStoreValue = {
  value: string;
  expiresAt?: number;
};

const kvStore = new Map<string, KvStoreValue>();

export const getKey = (key: string) => {
  let value = kvStore.get(key);

  if (!value) return undefined;

  if (value.expiresAt && value.expiresAt < Date.now()) {
    deleteKey(key);
    return undefined;
  }

  return value;
};

export const setKey = (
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

  return kvStore.set(key, { value, expiresAt: expirity });
};

export const deleteKey = (key: string) => {
  return kvStore.delete(key);
};
