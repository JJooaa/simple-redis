import { ECHO } from "./echo";
import { GET } from "./get";
import { LLEN } from "./llen";
import { LPOP } from "./lpop";
import { LPUSH } from "./lpush";
import { LRANGE } from "./lrange";
import { PING } from "./ping";
import { RPUSH } from "./rpush";
import { SET } from "./set";

export const commandHandlers = {
  ECHO,
  GET,
  PING,
  SET,
  RPUSH,
  LPUSH,
  LRANGE,
  LLEN,
  LPOP,
};
