import { getEntry } from "../kvStore";
import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/llen/
 */
export const LLEN = (args: string[]) => {
  const [key] = args;
  const length = getEntry(key)?.value.length ?? 0;

  return RESP.integer(length);
};
