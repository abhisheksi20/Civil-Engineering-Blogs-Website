import { describe, expect, it } from "vitest";
import { isSafeHref } from "./safe-url.js";

describe("isSafeHref", () => {
  it("allows http and https", () => {
    expect(isSafeHref("https://example.com/path")).toBe(true);
    expect(isSafeHref("http://localhost:3000")).toBe(true);
  });

  it("allows mailto", () => {
    expect(isSafeHref("mailto:user@example.com")).toBe(true);
  });

  it("rejects javascript and data URLs", () => {
    expect(isSafeHref("javascript:alert(1)")).toBe(false);
    expect(isSafeHref("data:text/html,<script>")).toBe(false);
  });

  it("rejects protocol-relative URLs", () => {
    expect(isSafeHref("//evil.com")).toBe(false);
  });
});
