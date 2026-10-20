import {
  isSafeHref,
  MATH_LATEX_MAX_LENGTH,
  normalizeCalloutKind,
  type CalloutKind,
  type TipTapDoc,
} from "@civblogs/shared";
import { Fragment, type ReactNode } from "react";
import { renderLatex } from "@/components/math-extension";

type Mark = { type?: string; attrs?: Record<string, unknown> };

type StoryNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Mark[];
  content?: StoryNode[];
};

const CALLOUT_LABELS: Record<CalloutKind, string> = {
  note: "Note",
  code: "Code",
  example: "Example",
};

function applyMarks(text: string, marks: Mark[] | undefined): ReactNode {
  return (marks ?? []).reduce<ReactNode>((node, mark) => {
    if (mark.type === "bold") return <strong>{node}</strong>;
    if (mark.type === "italic") return <em>{node}</em>;
    if (mark.type === "code") return <code>{node}</code>;
    if (mark.type === "strike") return <s>{node}</s>;
    if (mark.type === "link") {
      const href = String(mark.attrs?.href ?? "");
      if (!isSafeHref(href)) return node;
      return (
        <a href={href} className="tiptap-link" rel="noopener noreferrer nofollow" target="_blank">
          {node}
        </a>
      );
    }
    return node;
  }, text);
}

function renderNodes(nodes: StoryNode[] | undefined, path: string): ReactNode[] {
  if (!nodes?.length) return [];
  return nodes.map((node, index) => renderNode(node, `${path}.${index}`));
}

function renderNode(node: StoryNode, key: string): ReactNode {
  const children = renderNodes(node.content, key);
  const attrs = node.attrs ?? {};

  switch (node.type) {
    case "text":
      return <Fragment key={key}>{applyMarks(node.text ?? "", node.marks)}</Fragment>;
    case "paragraph":
      return <p key={key}>{children}</p>;
    case "heading": {
      const level = attrs.level === 3 ? "h3" : "h2";
      const Tag = level;
      return <Tag key={key}>{children}</Tag>;
    }
    case "bulletList":
      return <ul key={key}>{children}</ul>;
    case "orderedList":
      return <ol key={key}>{children}</ol>;
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;
    case "codeBlock":
      return (
        <pre key={key}>
          <code>{children}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr key={key} />;
    case "hardBreak":
      return <br key={key} />;
    case "image": {
      const src = String(attrs.src ?? "");
      if (!isSafeHref(src)) return null;
      const alt = typeof attrs.alt === "string" ? attrs.alt : "";
      return (
        // Story pictures come from the editor; size is unknown until the file loads.
        // eslint-disable-next-line @next/next/no-img-element
        <img key={key} src={src} alt={alt} className="tiptap-image" />
      );
    }
    case "table":
      return (
        <table key={key}>
          <tbody>{children}</tbody>
        </table>
      );
    case "tableRow":
      return <tr key={key}>{children}</tr>;
    case "tableHeader":
      return <th key={key}>{children}</th>;
    case "tableCell":
      return <td key={key}>{children}</td>;
    case "inlineMath":
    case "blockMath": {
      const latex = String(attrs.latex ?? "").slice(0, MATH_LATEX_MAX_LENGTH);
      const block = node.type === "blockMath";
      const Tag = block ? "div" : "span";
      return (
        <Tag
          key={key}
          className={block ? "math-block" : "math-inline"}
          data-inline-math={block ? undefined : ""}
          data-block-math={block ? "" : undefined}
          dangerouslySetInnerHTML={{ __html: renderLatex(latex, block) }}
        />
      );
    }
    case "callout": {
      const kind = normalizeCalloutKind(attrs.kind);
      return (
        <aside key={key} data-callout="" data-kind={kind} className={`callout callout-${kind}`}>
          <span className="callout-label">{CALLOUT_LABELS[kind]}</span>
          <div className="callout-body">{children}</div>
        </aside>
      );
    }
    default:
      return children.length ? <Fragment key={key}>{children}</Fragment> : null;
  }
}

/** Story text as HTML, so the first response includes the article. */
export function StoryHtml({ content }: { content: TipTapDoc }) {
  const doc = content as StoryNode;
  return (
    <div className="tiptap tiptap-readonly">
      <div className="ProseMirror">{renderNodes(doc.content, "doc")}</div>
    </div>
  );
}
