import { pushEntry } from "../kvStore";
import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/lpush/
 */
export const LPUSH = (args: string[]) => {
  const [key, ...values] = args;

  if (!key || !values) {
    return RESP.error("Missing key and or value.");
  }

  const entry = pushEntry(key, values, "prepend");

  // TODO: proper error handling for handling WRONGTYPES
  if (!entry) {
    return RESP.error(
      "WRONGTYPE Operation against a key holding the wrong kind of value"
    );
  }

  return RESP.integer(entry);
};
