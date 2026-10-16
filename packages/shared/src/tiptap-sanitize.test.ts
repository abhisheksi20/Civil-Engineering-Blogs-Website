import { describe, expect, it } from "vitest";
import { sanitizeTipTapDocument } from "./tiptap-sanitize.js";

describe("sanitizeTipTapDocument", () => {
  it("keeps a known callout kind", () => {
    const doc = sanitizeTipTapDocument({
      type: "doc",
      content: [{ type: "callout", attrs: { kind: "code" }, content: [{ type: "paragraph" }] }],
    });
    expect(doc.content?.[0]).toMatchObject({ type: "callout", attrs: { kind: "code" } });
  });

  it("replaces an unknown callout kind with note", () => {
    const doc = sanitizeTipTapDocument({
      type: "doc",
      content: [{ type: "callout", attrs: { kind: "script" }, content: [{ type: "paragraph" }] }],
    });
    expect(doc.content?.[0]).toMatchObject({ type: "callout", attrs: { kind: "note" } });
  });
});
