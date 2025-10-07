import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/echo/
 */
export const ECHO = (args: string[]) => {
  const [value] = args;
  if (!value) return RESP.error("Missing ECHO argument.");
  return RESP.simple(value);
};
