import { describe, expect, it } from "vitest";
import { getSessionToken, setSessionToken } from "./session-token";

describe("session-token", () => {
  it("stores and retrieves token", () => {
    setSessionToken("abc123");
    expect(getSessionToken()).toBe("abc123");
  });

  it("clears token when set to null", () => {
    setSessionToken("abc123");
    setSessionToken(null);
    expect(getSessionToken()).toBeNull();
  });
});
