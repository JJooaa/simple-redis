const respArray = (list: string[]) => {
  let result = `*${list.length}\r\n`;
  for (const item of list) {
    result += `$${item.length}\r\n${item}\r\n`; // bulk string
  }
  return result;
};

export const RESP = {
  simple: (data: string) => `+${data}\r\n`,
  bulk: (data: string) => `$${data.length}\r\n${data}\r\n`,
  array: (data: string[]) => respArray(data),
  integer: (num: number) => `:${num}\r\n`,
  error: (data: string) => `-ERR ${data}\r\n`,
  null: () => `$-1\r\n`,
};
