import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export function generateEmailCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashEmailCode(secret: string, email: string, code: string): string {
  return createHmac("sha256", secret).update(`${email.toLowerCase()}:${code}`).digest("hex");
}

export function emailCodesMatch(
  secret: string,
  email: string,
  code: string,
  codeHash: string,
): boolean {
  const actual = hashEmailCode(secret, email, code);
  const left = Buffer.from(actual, "hex");
  const right = Buffer.from(codeHash, "hex");
  if (left.length === 0 || left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
