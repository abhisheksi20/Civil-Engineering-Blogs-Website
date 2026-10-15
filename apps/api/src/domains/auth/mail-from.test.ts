import { describe, expect, it } from "vitest";
import { parseMailFrom } from "./mail-from.js";

describe("parseMailFrom", () => {
  it("parses a bare email", () => {
    expect(parseMailFrom("civilblogs.mail@gmail.com")).toEqual({
      name: "CivBlogs",
      email: "civilblogs.mail@gmail.com",
    });
  });

  it("parses a display name", () => {
    expect(parseMailFrom("CivBlogs <civilblogs.mail@gmail.com>")).toEqual({
      name: "CivBlogs",
      email: "civilblogs.mail@gmail.com",
    });
  });

  it("rejects a value that is not an email", () => {
    expect(() => parseMailFrom("not-an-email")).toThrow(/MAIL_FROM/);
  });
});
