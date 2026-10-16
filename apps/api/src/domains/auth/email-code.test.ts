import { describe, expect, it } from "vitest";
import { emailCodesMatch, generateEmailCode, hashEmailCode } from "./email-code.js";

const secret = "test-email-otp-secret";

describe("email verification codes", () => {
  it("generates a 6-digit code", () => {
    expect(generateEmailCode()).toMatch(/^\d{6}$/);
  });

  it("matches only the same email and code", () => {
    const hash = hashEmailCode(secret, "user@example.com", "123456");
    expect(emailCodesMatch(secret, "user@example.com", "123456", hash)).toBe(true);
    expect(emailCodesMatch(secret, "other@example.com", "123456", hash)).toBe(false);
    expect(emailCodesMatch(secret, "user@example.com", "000000", hash)).toBe(false);
    expect(emailCodesMatch(secret, "user@example.com", "123456", "zz")).toBe(false);
  });
});
