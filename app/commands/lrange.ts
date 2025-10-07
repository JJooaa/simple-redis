import { getEntry } from "../kvStore";
import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/lrange/
 */

export const LRANGE = (args: string[]) => {
  const [key, startIdx, endIdx] = args;
  const entry = getEntry(key);

  // If the list doesn't exist, an empty array is returned.
  if (!entry || entry.type !== "list") return RESP.array([]);

  let start = Number(startIdx);
  let end = Number(endIdx);

  if (start < 0) start += entry.value.length; // convert to positive
  if (start < 0) start = 0; // if its longer than the list set to 0

  if (end < 0) end += entry.value.length; // convert to positive
  if (end >= 0) end += 1; // On positive, add 1 for inclusive index

  const res = entry.value.slice(start, end);

  return RESP.array(res);
};
// [ 0    1    2    3    4 ]
// ["a", "b", "c", "d", "e"]
// [-5   -4   -3   -2   -1 ]
