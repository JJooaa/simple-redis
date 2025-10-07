import { pushEntry } from "../kvStore";
import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/rpush/
 */
export const RPUSH = (args: string[]) => {
  const [key, ...values] = args;

  if (!key || !values) {
    return RESP.error("Missing key and or value.");
  }

  const entry = pushEntry(key, values, "append");
  if (!entry) {
    return RESP.error(
      "WRONGTYPE Operation against a key holding the wrong kind of value"
    );
  }

  return RESP.integer(entry);
};
