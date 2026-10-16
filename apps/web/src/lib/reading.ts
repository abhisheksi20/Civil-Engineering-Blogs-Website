import type { TipTapDoc } from "@civblogs/shared";

export const READING_SESSION_KEY = "civblogs-reading";
export const READING_SIZE_KEY = "civblogs-reading-size";
export const READING_WIDTH_KEY = "civblogs-reading-width";

export const READING_SIZES = ["sm", "md", "lg"] as const;
export const READING_WIDTHS = ["narrow", "normal", "wide"] as const;

export type ReadingSize = (typeof READING_SIZES)[number];
export type ReadingWidth = (typeof READING_WIDTHS)[number];

export type ArticleHeading = {
  id: string;
  level: 2 | 3;
  text: string;
};

/** Minutes at 200 words per minute. Zero when there is no text. */
export function readingMinutes(wordCount: number): number {
  if (!wordCount || wordCount < 1) return 0;
  return Math.max(1, Math.round(wordCount / 200));
}

export function readingTimeLabel(wordCount: number): string | null {
  const minutes = readingMinutes(wordCount);
  if (minutes < 1) return null;
  return `${minutes} min read`;
}

export function readingLeftLabel(wordCount: number, progress: number): string {
  const minutes = readingMinutes(wordCount);
  if (minutes < 1) return "";
  if (progress >= 0.98) return "Done";
  if (progress <= 0.02) return `${minutes} min read`;
  const left = Math.max(1, Math.ceil(minutes * (1 - progress)));
  return `${left} min left`;
}

/** Mid-story progress worth restoring. Finished and barely started stay at the top. */
export function canResume(progress: number | null | undefined): progress is number {
  return typeof progress === "number" && progress >= 0.02 && progress < 0.98;
}

export function headingDomId(text: string, index: number, used: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "section";
  let id = base;
  if (used.has(id)) id = `${base}-${index}`;
  used.add(id);
  return id;
}

type TipTapNode = {
  type?: string;
  attrs?: { level?: number };
  content?: TipTapNode[];
  text?: string;
};

function nodeText(node: TipTapNode): string {
  const parts: string[] = [];
  function walk(current: TipTapNode) {
    if (typeof current.text === "string") parts.push(current.text);
    current.content?.forEach(walk);
  }
  walk(node);
  return parts.join("").trim();
}

/** Headings in document order. Ids match `stampReadingHeadings`. */
export function articleHeadings(doc: TipTapDoc): ArticleHeading[] {
  const nodes = (doc.content ?? []) as TipTapNode[];
  const used = new Set<string>();
  const headings: ArticleHeading[] = [];
  nodes.forEach((node, index) => {
    if (node.type !== "heading") return;
    const level = node.attrs?.level;
    if (level !== 2 && level !== 3) return;
    const text = nodeText(node);
    if (!text) return;
    headings.push({ id: headingDomId(text, index, used), level, text });
  });
  return headings;
}

export function stampReadingHeadings(root: HTMLElement): ArticleHeading[] {
  const nodes = root.querySelectorAll("h2, h3");
  const used = new Set<string>();
  const headings: ArticleHeading[] = [];
  nodes.forEach((node, index) => {
    const text = headingLabel(node);
    if (!text) return;
    const level = node.tagName === "H2" ? 2 : 3;
    const id = headingDomId(text, index, used);
    node.id = id;
    headings.push({ id, level, text });
  });
  return headings;
}

function headingLabel(node: Element): string {
  const copy = node.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".heading-anchor").forEach((anchor) => anchor.remove());
  return copy.textContent?.trim() ?? "";
}

export function readStoredSize(): ReadingSize {
  try {
    const value = localStorage.getItem(READING_SIZE_KEY);
    if (value === "sm" || value === "md" || value === "lg") return value;
  } catch {
    /* private mode */
  }
  return "md";
}

export function readStoredWidth(): ReadingWidth {
  try {
    const value = localStorage.getItem(READING_WIDTH_KEY);
    if (value === "narrow" || value === "normal" || value === "wide") return value;
  } catch {
    /* private mode */
  }
  return "normal";
}

export function readingSessionOpen(): boolean {
  try {
    return sessionStorage.getItem(READING_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function setReadingSession(open: boolean) {
  try {
    if (open) sessionStorage.setItem(READING_SESSION_KEY, "1");
    else sessionStorage.removeItem(READING_SESSION_KEY);
  } catch {
    /* private mode */
  }
}
