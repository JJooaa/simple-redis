const kvStore = new Map<string, string>();

export const getKey = (key: string) => {
  if (kvStore.has(key)) {
    return kvStore.get(key) as string;
  }
  return false;
};

export const setKey = (key: string, value: string) => {
  return kvStore.set(key, value);
};
