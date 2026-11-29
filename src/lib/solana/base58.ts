const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const MAP = new Map<string, number>([...ALPHABET].map((char, index) => [char, index]));

export function base58Encode(bytes: Uint8Array): string {
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros += 1;

  let value = 0n;
  for (const byte of bytes) value = value * 256n + BigInt(byte);

  let output = "";
  while (value > 0n) {
    const remainder = Number(value % 58n);
    output = ALPHABET[remainder] + output;
    value /= 58n;
  }

  return "1".repeat(zeros) + output;
}

export function base58Decode(input: string): Uint8Array {
  const trimmed = input.trim();
  if (trimmed.length === 0) return new Uint8Array();

  let zeros = 0;
  while (zeros < trimmed.length && trimmed[zeros] === "1") zeros += 1;

  let value = 0n;
  for (const char of trimmed) {
    const digit = MAP.get(char);
    if (digit === undefined) throw new Error(`Invalid base58 character: ${char}`);
    value = value * 58n + BigInt(digit);
  }

  const bytes: number[] = [];
  while (value > 0n) {
    bytes.unshift(Number(value % 256n));
    value /= 256n;
  }

  return Uint8Array.from([...new Array<number>(zeros).fill(0), ...bytes]);
}
