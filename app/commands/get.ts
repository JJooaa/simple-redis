import { getEntry } from "../kvStore";
import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/get/
 */
export const GET = (args: string[]) => {
  const [key] = args;
  if (!key) return RESP.error("Missing key");

  const entry = getEntry(key);

  if (!entry) return RESP.null();

  if (entry.type !== "string") {
    return RESP.error(
      "WRONGTYPE Operation against a key holding the wrong kind of value"
    );
  }

  return RESP.bulk(entry.value);
};
