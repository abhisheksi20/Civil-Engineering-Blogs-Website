import { describe, expect, it } from "vitest";
import {
  extractTextFromTipTap,
} from "./services/articles.service.js";

describe("extractTextFromTipTap", () => {
  it("returns empty string for empty doc", () => {
    expect(extractTextFromTipTap({ type: "doc", content: [] })).toBe("");
  });

  it("collects text from nested nodes", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Hello" }, { type: "text", text: " world" }],
        },
      ],
    };
    expect(extractTextFromTipTap(doc)).toBe("Hello world");
  });
});
