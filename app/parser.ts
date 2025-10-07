// Current impl is simple; expects a full buffer and returns result as ["<command>", "foo", "bar"]
export const parseRedisRequest = (buffer: string) => {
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
