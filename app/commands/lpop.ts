import { popEntry } from "../kvStore";
import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/lpop/
 */
export const LPOP = (args: string[]) => {
  const [key, elements] = args;

  const entry = popEntry(key, elements);

  if (!entry) {
    return RESP.null();
  }

  if (Array.isArray(entry)) {
    return RESP.array(entry);
  }

  return RESP.bulk(entry);
};
