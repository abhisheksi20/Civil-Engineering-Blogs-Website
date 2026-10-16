import { mergeAttributes, Node } from "@tiptap/core";
import { normalizeCalloutKind, type CalloutKind } from "@civblogs/shared";

const LABELS: Record<CalloutKind, string> = {
  note: "Note",
  code: "Code",
  example: "Example",
};

export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,

  addAttributes() {
    return {
      kind: {
        default: "note",
        parseHTML: (element) => normalizeCalloutKind(element.getAttribute("data-kind")),
        renderHTML: (attributes) => ({
          "data-kind": normalizeCalloutKind(attributes.kind),
        }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "aside[data-callout]" }];
  },

  renderHTML({ HTMLAttributes }) {
    const kind = normalizeCalloutKind(HTMLAttributes["data-kind"]);
    return [
      "aside",
      mergeAttributes(HTMLAttributes, {
        "data-callout": "",
        class: `callout callout-${kind}`,
      }),
      ["span", { class: "callout-label" }, LABELS[kind]],
      ["div", { class: "callout-body" }, 0],
    ];
  },
});
