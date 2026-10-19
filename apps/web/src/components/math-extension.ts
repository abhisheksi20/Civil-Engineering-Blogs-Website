import { mergeAttributes, Node } from "@tiptap/core";
import { MATH_LATEX_MAX_LENGTH } from "@civblogs/shared";
import katex from "katex";

export function renderLatex(latex: string, displayMode: boolean) {
  const source = latex.slice(0, MATH_LATEX_MAX_LENGTH);
  return katex.renderToString(source, { throwOnError: false, displayMode });
}

function mathAttributes() {
  return {
    latex: {
      default: "",
      parseHTML: (element: HTMLElement) => element.getAttribute("data-latex") ?? "",
      renderHTML: (attributes: { latex?: string }) => ({
        "data-latex": String(attributes.latex ?? "").slice(0, MATH_LATEX_MAX_LENGTH),
      }),
    },
  };
}

export const InlineMath = Node.create({
  name: "inlineMath",
  group: "inline",
  inline: true,
  atom: true,

  addAttributes() {
    return mathAttributes();
  },

  parseHTML() {
    return [{ tag: "span[data-inline-math]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, { "data-inline-math": "", class: "math-inline" }),
    ];
  },

  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement("span");
      dom.className = "math-inline";
      dom.setAttribute("data-inline-math", "");
      dom.innerHTML = renderLatex(String(node.attrs.latex ?? ""), false);
      return { dom };
    };
  },
});

export const BlockMath = Node.create({
  name: "blockMath",
  group: "block",
  atom: true,

  addAttributes() {
    return mathAttributes();
  },

  parseHTML() {
    return [{ tag: "div[data-block-math]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-block-math": "", class: "math-block" }),
    ];
  },

  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement("div");
      dom.className = "math-block";
      dom.setAttribute("data-block-math", "");
      dom.innerHTML = renderLatex(String(node.attrs.latex ?? ""), true);
      return { dom };
    };
  },
});
