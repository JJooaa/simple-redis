import { getListEntry } from "../kvStore";
import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/lrange/
 */
export const LRANGE = (args: string[]) => {
  const [key, startIdx, endIdx] = args;
  const list = getListEntry(key, startIdx, endIdx);
  return RESP.array(list);
};
