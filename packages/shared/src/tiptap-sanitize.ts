import { normalizeCalloutKind } from "./callout.js";
import { MATH_LATEX_MAX_LENGTH } from "./comments.js";
import type { TipTapDoc } from "./schemas.js";
import { isSafeHref } from "./safe-url.js";

type JsonNode = {
  type?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: JsonNode[];
  text?: string;
};

function sanitizeNode(node: JsonNode): JsonNode {
  const next: JsonNode = { ...node };

  if (Array.isArray(node.marks)) {
    next.marks = node.marks.map((mark) => {
      if (mark.type !== "link" || !mark.attrs?.href) return mark;
      const href = String(mark.attrs.href);
      if (isSafeHref(href)) return mark;
      return { ...mark, attrs: { ...mark.attrs, href: "#" } };
    });
  }

  if (node.type === "image" && node.attrs?.src) {
    const src = String(node.attrs.src);
    if (!isSafeHref(src)) {
      next.attrs = { ...node.attrs, src: "" };
    }
  }

if (node.type === "callout") {
    next.attrs = { kind: normalizeCalloutKind(node.attrs?.kind) };
  }

  if (node.type === "inlineMath" || node.type === "blockMath") {
    const latex = String(node.attrs?.latex ?? "").slice(0, MATH_LATEX_MAX_LENGTH);
    next.attrs = { latex };
  }

  if (Array.isArray(node.content)) {
    next.content = node.content.map(sanitizeNode);
  }

  return next;
}

/** Strip unsafe link/image URLs from stored TipTap JSON (XSS hardening). */
export function sanitizeTipTapDocument(doc: TipTapDoc): TipTapDoc {
  const root = doc as JsonNode;
  if (root.type !== "doc") return doc;
  return sanitizeNode(root) as TipTapDoc;
}
