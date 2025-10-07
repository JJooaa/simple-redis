import { setEntry } from "../kvStore";
import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/set/
 */
export const SET = (args: string[]) => {
  const [key, value, option, optionValue] = args;

  if (!value || !key) {
    return RESP.error("Missing key and or value.");
  }

  setEntry(key, value, option, optionValue);
  return RESP.simple("OK");
};
