import { RESP } from "../protocol";

/**
 * Documentation: https://redis.io/docs/latest/commands/ping/
 */
export const PING = () => RESP.simple("PONG");
