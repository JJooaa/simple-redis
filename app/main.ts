import * as net from "net";
import {
  getEntry,
  getListEntry,
  lPopEntry,
  pushEntry,
  setEntry,
} from "./kvStore";

// https://redis.io/docs/latest/develop/reference/protocol-spec/#arrays

// Requests look like this to redis server: *1\r\n$4\r\nPING\r\n
// You can use print statements as follows for debugging, they'll be visible when running tests.
console.log("Logs from your program will appear here!");

const responseNullBulkString = () => {
  return "$-1\r\n";
};

const responseBulkString = (data: string) => {
  return `$${data.length}\r\n${data}\r\n` as const;
};

const responseError = (data: string) => {
  return `-ERR ${data}\r\n` as const;
};

const responseSimpleString = (data: string) => {
  return `+${data}\r\n` as const;
};

const responseInteger = (length: number) => {
  return `:${length}\r\n`;
};

const responseArray = (list: string[]) => {
  let result = `*${list.length}\r\n`;
  for (const item of list) {
    result += responseBulkString(item);
  }
  return result;
};

const COMMANDS = [
  "ECHO",
  "SET",
  "GET",
  "INCR",
  "PING",
  "RPUSH",
  "LRANGE",
  "LPUSH",
  "LLEN",
  "LPOP",
] as const;

const isValidCommand = (command: string) => {
  return COMMANDS.find((c) => c === command.toUpperCase());
};

// Current impl is simple; expects a full buffer and returns result as ["<command>", "foo", "bar"]
const parseRedisRequest = (buffer: string) => {
  const items = buffer.split("\r\n"); // [ "*1", "$4", "PING", "" ]
  let result: string[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item) continue;

    const prefix = items[i][0];

    switch (prefix) {
      case "*":
        break;
      case "$":
        // const length = Number(items[i].slice(1));
        // if (items[i + 1].length === length) {
        //   result.push(items[i + 1]);
        // }
        result.push(items[i + 1]); // [$5, "hello"] -> "hello"
        break;
      case ":":
        result.push(items[i].slice(1)); // [:12] -> returns 12
        break;
      default:
        break;
    }
  }

  return result;
};

const server: net.Server = net.createServer((connection: net.Socket) => {
  connection.on("data", (buffer: Buffer) => {
    const request = parseRedisRequest(buffer.toString());
    const command = isValidCommand(request[0]);

    if (!command) {
      console.log(`${command} is NOT a valid command`);
      return connection.write(responseError("Invalid command"));
    }

    const args = request.slice(1); // [key, value, foo, bar]
    console.log("------------------");
    console.log("COMMAND", command);
    console.log("ARGS:", args);
    console.log("------------------");

    switch (command) {
      // pongs the ping
      case "PING": {
        return connection.write(responseSimpleString("PONG"));
      }

      // echoes given argument
      case "ECHO": {
        const [value] = args;

        if (!value) {
          return connection.write(responseError("Missing ECHO argument."));
        }

        return connection.write(responseSimpleString(args[0]));
      }

      // sets a value to string entry, and returns "OK"
      case "SET": {
        const [key, value, option, optionValue] = args;
        if (!value || !key) {
          return connection.write(responseError("Missing key and or value."));
        }

        setEntry(key, value, option, optionValue);
        return connection.write(responseSimpleString("OK"));
      }

      // returns a string entry
      case "GET": {
        const [key] = args;
        if (!key) return connection.write(responseError("Missing key"));

        const entry = getEntry(key);
        if (!entry) return connection.write(responseNullBulkString());
        if (entry.type !== "string") {
          return connection.write(
            responseError(
              "WRONGTYPE Operation against a key holding the wrong kind of value"
            )
          );
        }

        return connection.write(responseBulkString(entry.value));
      }

      // appends values to a list, and returns the new length
      case "RPUSH": {
        const [key, ...values] = args;

        if (!key || !values) {
          return connection.write(responseError("Missing key and or value."));
        }

        const entry = pushEntry(key, values, "append");
        if (!entry) {
          return connection.write(
            responseError(
              "WRONGTYPE Operation against a key holding the wrong kind of value"
            )
          );
        }

        return connection.write(responseInteger(entry));
      }

      // prepends values to a list, and returns the new length
      case "LPUSH": {
        const [key, ...values] = args;

        if (!key || !values) {
          return connection.write(responseError("Missing key and or value."));
        }
        const entry = pushEntry(key, values, "prepend");

        // TODO: proper error handling for handling WRONGTYPES
        if (!entry) {
          return connection.write(
            responseError(
              "WRONGTYPE Operation against a key holding the wrong kind of value"
            )
          );
        }

        return connection.write(responseInteger(entry));
      }

      // returns a range of elements in a list from [startIdx...endIDx] (endIdx is inclusive)
      case "LRANGE": {
        const [key, startIdx, endIdx] = args;
        const list = getListEntry(key, startIdx, endIdx);

        if (list.length === 0) {
          return connection.write(responseArray([]));
        }

        return connection.write(responseArray(list));
      }

      // returns length of a list
      case "LLEN": {
        const [key] = args;
        const length = getEntry(key)?.value.length ?? 0;

        return connection.write(responseInteger(length));
      }

      // removes the first element in a list, and returns it
      // returns "null bulk string" if the list is empty or doesn't exist
      // can remove multiple elements
      case "LPOP": {
        const [key, elements] = args;

        const entry = lPopEntry(key, elements);

        if (!entry) {
          return connection.write(responseNullBulkString());
        }

        if (Array.isArray(entry)) {
          return connection.write(responseArray(entry));
        }

        return connection.write(responseBulkString(entry));
      }

      default: {
        console.log("Unhandled command");
        const response = responseError("Unhandled command");
        return connection.write(response);
      }
    }
  });

  // Connection closed
  connection.on("close", () => {
    console.log("Connection closed");
  });
});

server.listen(6379, "127.0.0.1");
