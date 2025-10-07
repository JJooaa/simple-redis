import { kvStore } from "../kvStore";
import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/set/
 */
export const SET = (args: string[]) => {
  const [key, value, option, optionValue] = args;

  if (!value || !key) {
    return RESP.error("Missing key and or value.");
  }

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

  kvStore.set(key, {
    type: "string",
    value,
    expiresAt: expirity,
  });

  return RESP.simple("OK");
};
