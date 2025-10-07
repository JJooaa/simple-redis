import * as net from "net";
import { parseRedisRequest } from "./parser";
import { RESP } from "./protocol";
import { commandHandlers } from "./commands";

// Requests look like this to redis server: *1\r\n$4\r\nPING\r\n
console.log("Logs from your program will appear here!");

type Command = keyof typeof commandHandlers;

const isValidCommand = (command: string) => {
  return (Object.keys(commandHandlers) as Command[]).find(
    (cmd) => cmd === command.toUpperCase()
  );
};

const server: net.Server = net.createServer((connection: net.Socket) => {
  connection.on("data", (buffer: Buffer) => {
    const [cmd, ...args] = parseRedisRequest(buffer.toString());
    const command = isValidCommand(cmd);

    if (!command) {
      console.log(`${command} is NOT a valid command`);
      return connection.write(RESP.error("Invalid command"));
    }

    console.log("------------------");
    console.log("COMMAND", command);
    console.log("ARGS:", args);
    console.log("------------------");

    const handler = commandHandlers[command];
    connection.write(handler(args));
  });

  // Connection closed
  connection.on("close", () => {
    console.log("Connection closed");
  });
});

server.listen(6379, "127.0.0.1");
