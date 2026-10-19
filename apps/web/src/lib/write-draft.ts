import type { TipTapDoc } from "@civblogs/shared";

const WRITE_DRAFT_KEY = "civblogs-write-draft";
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 14;

export type LocalWriteDraft = {
  title: string;
  subtitle: string;
  content: TipTapDoc;
  domains: string[];
  tags: string;
  contentType: string;
  savedAt: number;
};

function storageKey(articleId?: string) {
  return articleId ? `${WRITE_DRAFT_KEY}:${articleId}` : WRITE_DRAFT_KEY;
}

export function readWriteDraft(articleId?: string): LocalWriteDraft | null {
  try {
    const raw = localStorage.getItem(storageKey(articleId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalWriteDraft;
    if (!parsed || typeof parsed.title !== "string" || !parsed.content) return null;
    if (typeof parsed.savedAt !== "number" || Date.now() - parsed.savedAt > MAX_AGE_MS) {
      localStorage.removeItem(storageKey(articleId));
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeWriteDraft(articleId: string | undefined, draft: LocalWriteDraft) {
  localStorage.setItem(storageKey(articleId), JSON.stringify(draft));
}

export function clearWriteDraft(articleId?: string) {
  localStorage.removeItem(storageKey(articleId));
}
