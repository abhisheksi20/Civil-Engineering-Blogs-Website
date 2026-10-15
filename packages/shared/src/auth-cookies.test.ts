import { describe, expect, it } from "vitest";
import { parseCookieHeader } from "./auth-cookies.js";

describe("parseCookieHeader", () => {
  it("returns empty for missing header", () => {
    expect(parseCookieHeader(undefined)).toEqual({});
  });

  it("parses multiple cookies", () => {
    expect(parseCookieHeader("a=1; b=hello%20world")).toEqual({
      a: "1",
      b: "hello world",
    });
  });
});
