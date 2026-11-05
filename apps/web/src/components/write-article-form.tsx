"use client";

import {
  CIVIL_DOMAINS,
  CIVIL_DOMAIN_LABELS,
  CONTENT_TYPES,
  CONTENT_TYPE_LABELS,
  SERIES_PART_MAX,
  SERIES_PART_MIN,
  SERIES_TITLE_MAX_LENGTH,
  createArticleSchema,
  firstZodErrorMessage,
  updateArticleSchema,
  type CivilDomain,
  type ContentType,
  type TipTapDoc,
} from "@civblogs/shared";
import { Save, Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  ArticleEditor,
  countWords,
  isEmptyTipTapDoc,
} from "@/components/article-editor";
import { ReadingMode } from "@/components/reading-mode";
import { type ArticleSeries } from "@/components/series-nav";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import { notifyFromError } from "@/lib/notify";
import { clearWriteDraft, readWriteDraft, writeWriteDraft } from "@/lib/write-draft";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export type WriteArticleInitial = {
  articleId: string;
  slug: string;
  title: string;
  subtitle: string;
  content: TipTapDoc;
  domains: string[];
  tags: string[];
  contentType: string;
  status: "draft" | "published";
  seriesTitle?: string;
  seriesPart?: number | null;
};

type WriteArticleFormProps = {
  mode: "create" | "edit";
  initial?: WriteArticleInitial;
};

async function seriesForPreview(input: {
  title: string;
  seriesTitle: string;
  seriesPart: number;
  slug?: string;
}): Promise<ArticleSeries> {
  const current = {
    slug: input.slug || "draft-preview",
    title: input.title,
    part: input.seriesPart,
    current: true,
  };
  try {
    const data = await apiFetch<{
      items: {
        slug: string;
        title: string;
        seriesTitle?: string | null;
        seriesPart?: number | null;
      }[];
    }>("/api/articles?authorId=me&limit=50");
    const others = (data.items ?? [])
      .filter(
        (item) =>
          item.slug !== input.slug &&
          item.seriesTitle?.trim().toLowerCase() === input.seriesTitle.toLowerCase() &&
          item.seriesPart != null,
      )
      .map((item) => ({
        slug: item.slug,
        title: item.title,
        part: item.seriesPart ?? null,
        current: false,
      }));
    const parts = [...others, current].sort((a, b) => (a.part ?? 0) - (b.part ?? 0));
    const total = Math.max(...parts.map((part) => part.part ?? 0));
    return { title: input.seriesTitle, part: input.seriesPart, total, parts };
  } catch {
    return {
      title: input.seriesTitle,
      part: input.seriesPart,
      total: input.seriesPart,
      parts: [current],
    };
  }
}

export function WriteArticleForm({ mode, initial }: WriteArticleFormProps) {
  const router = useRouter();
  const formId = "write-form";
  const isEdit = mode === "edit" && initial;
  const isPublishedEdit = isEdit && initial.status === "published";

  const [content, setContent] = useState<TipTapDoc>(
    initial?.content ?? {
      type: "doc",
      content: [{ type: "paragraph" }],
    },
  );
  const [title, setTitle] = useState(initial?.title ?? "");
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? "");
  const [domains, setDomains] = useState<string[]>(initial?.domains ?? []);
  const [tags, setTags] = useState(initial?.tags.join(", ") ?? "");
  const [contentType, setContentType] = useState(initial?.contentType ?? "article");
  const [wordCount, setWordCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(true);
const [preview, setPreview] = useState<{
    title: string;
    subtitle: string;
    domains: string[];
    series: ArticleSeries | null;
  } | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const user = useAuthStore((s) => s.user);
  const [draftReady, setDraftReady] = useState(false);
  const [autosavedAt, setAutosavedAt] = useState<number | null>(null);

  useEffect(() => {
    const stored = readWriteDraft(initial?.articleId);
    if (stored) {
      setTitle(stored.title);
      setSubtitle(stored.subtitle);
      setContent(stored.content);
      setDomains(stored.domains);
      setTags(stored.tags);
      setContentType(stored.contentType);
      setAutosavedAt(stored.savedAt);
    }
    setDraftReady(true);
  }, [initial?.articleId]);

  useEffect(() => {
    if (!draftReady) return;
    const handle = window.setTimeout(() => {
      const empty =
        !title.trim() &&
        !subtitle.trim() &&
        isEmptyTipTapDoc(content) &&
        domains.length === 0 &&
        !tags.trim();
      if (empty && !initial) {
        clearWriteDraft();
        setAutosavedAt(null);
        return;
      }
      const savedAt = Date.now();
      writeWriteDraft(initial?.articleId, {
        title,
        subtitle,
        content,
        domains,
        tags,
        contentType,
        savedAt,
      });
      setAutosavedAt(savedAt);
    }, 800);
    return () => window.clearTimeout(handle);
  }, [draftReady, title, subtitle, content, domains, tags, contentType, initial]);

  /** `keep` = save fields only; do not change publish state (edit published posts). */
  async function save(
    intent: "draft" | "published" | "keep",
    e?: FormEvent,
  ) {
    e?.preventDefault();

    const form = document.getElementById(formId) as HTMLFormElement | null;
    if (!form) return;
    const data = new FormData(form);
    const tagList = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const seriesTitle = String(data.get("seriesTitle") ?? "").trim();
    const partRaw = String(data.get("seriesPart") ?? "").trim();

    if (!title.trim()) {
      setError("Add a title before saving.");
      return;
    }
    if (domains.length < 1) {
      setError("Pick at least one domain.");
      setSettingsOpen(true);
      return;
    }
    if (intent === "published" && isEmptyTipTapDoc(content)) {
      setError("Write some content before publishing.");
      return;
    }

    const payload: Record<string, unknown> = {
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      content,
      domains,
      tags: tagList,
      contentType,
    };
    if (seriesTitle) payload.seriesTitle = seriesTitle;
    else if (isEdit) payload.seriesTitle = "";
    if (partRaw) {
      const seriesPart = Number(partRaw);
      if (!Number.isInteger(seriesPart)) {
        setError("Part number must be a whole number.");
        setSettingsOpen(true);
        return;
      }
      payload.seriesPart = seriesPart;
    }
    if (intent === "draft") payload.status = "draft";
    if (intent === "published") payload.status = "published";

    const parsed = (isEdit ? updateArticleSchema : createArticleSchema).safeParse(payload);
    if (!parsed.success) {
      setError(firstZodErrorMessage(parsed.error));
      setSettingsOpen(true);
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (isEdit) {
        const result = await apiFetch<{ article: { slug: string } }>(
          `/api/articles/${initial.articleId}`,
          {
            method: "PATCH",
            body: JSON.stringify(parsed.data),
          },
        );
        clearWriteDraft(initial.articleId);
        router.refresh();
        router.push(`/articles/${result.article.slug}`);
      } else {
        const result = await apiFetch<{ article: { slug: string } }>("/api/articles", {
          method: "POST",
          body: JSON.stringify(parsed.data),
        });
        clearWriteDraft();
        router.refresh();
        router.push(`/articles/${result.article.slug}`);
      }
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not save article";
      setError(message);
      notifyFromError(err, message);
    } finally {
      setSaving(false);
    }
  }

async function openPreview() {
    const form = document.getElementById(formId) as HTMLFormElement | null;
    if (!form) return;
    const data = new FormData(form);
    const title = String(data.get("title") ?? "").trim();
    const domains = data.getAll("domains") as string[];
    if (!title) {
      setError("Add a title before preview.");
      return;
    }
    if (domains.length < 1) {
      setError("Pick at least one domain.");
      setSettingsOpen(true);
      return;
    }
    const seriesTitle = String(data.get("seriesTitle") ?? "").trim();
    const partRaw = String(data.get("seriesPart") ?? "").trim();
    const seriesPart = partRaw ? Number(partRaw) : null;
    if (seriesTitle && (seriesPart == null || !Number.isInteger(seriesPart))) {
      setError("Add a part number for this series.");
      setSettingsOpen(true);
      return;
    }
    if (!seriesTitle && seriesPart != null) {
      setError("Add a series title for this part.");
      setSettingsOpen(true);
      return;
    }

    setPreviewing(true);
    setError(null);
    const series =
      seriesTitle && seriesPart != null
        ? await seriesForPreview({
            title,
            seriesTitle,
            seriesPart,
            slug: initial?.slug,
          })
        : null;
    setPreview({
      title,
      subtitle: String(data.get("subtitle") ?? "").trim(),
      domains,
      series,
    });
    setPreviewing(false);
  }

  if (!draftReady) {
    return <p className="mx-auto max-w-2xl text-sm text-ink-muted">Loading your draft…</p>;
  }

  return (
    <div className="mx-auto max-w-2xl">
      {isEdit ? (
        <p className="mb-4 text-sm text-ink-muted">
          <Link href={`/articles/${initial.slug}`} className="text-ink hover:underline">
            ← Back to preview
          </Link>
        </p>
      ) : null}

      <div className="mb-6 flex items-baseline justify-between gap-3">
        <p className="text-sm text-ink-muted">
          {isEdit ? "Editing" : "New post"}
          {isEdit ? ` · ${initial.status === "published" ? "Published" : "Draft"}` : null} ·{" "}
          {wordCount} words
          {autosavedAt ? " · Saved on this device" : null}
        </p>
      </div>

      <form
        id={formId}
        className="space-y-0"
        onSubmit={(e) => save(isPublishedEdit ? "keep" : "draft", e)}
      >
        <input
          name="title"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Title"
          className={cn(
            "w-full bg-transparent font-serif text-4xl leading-tight text-ink",
            "outline-none placeholder:text-ink-muted",
          )}
        />
        <input
          name="subtitle"
          value={subtitle}
          onChange={(event) => setSubtitle(event.target.value)}
          placeholder="Subtitle (optional)"
          className={cn(
            "mt-3 w-full bg-transparent text-xl text-ink-muted outline-none",
            "placeholder:text-ink-muted",
          )}
        />

        <div className="mt-8">
          <ArticleEditor
            value={content}
            onChange={(doc, words) => {
              setContent(doc);
              setWordCount(words);
            }}
            onError={(message) => {
              setError(message);
              notifyFromError(new Error(message), message);
            }}
          />
        </div>

        <div className="mt-10 border-t border-line pt-6">
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            className={cn(
              "text-sm font-medium text-ink",
              "hover:text-ink-muted",
            )}
          >
            {settingsOpen ? "Hide post settings" : "Post settings"}
          </button>

          {settingsOpen ? (
            <div className="mt-4 space-y-5">
              <label className="block text-sm text-ink-soft">
                Content type
                <select
                  name="contentType"
value={contentType}
                  onChange={(event) => setContentType(event.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg px-3 text-ink"
                >
                  {CONTENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {CONTENT_TYPE_LABELS[type as ContentType]}
                    </option>
                  ))}
                </select>
              </label>

              <fieldset>
                <legend className="text-sm text-ink-soft">
                  Domains (pick at least one)
                </legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {CIVIL_DOMAINS.map((domain) => (
                    <label
                      key={domain}
                      className="flex items-center gap-2 text-sm text-ink-soft"
                    >
                      <input
                        type="checkbox"
                        name="domains"
                        value={domain}
                        checked={domains.includes(domain)}
                        onChange={(event) => {
                          setDomains((current) =>
                            event.target.checked
                              ? [...current, domain]
                              : current.filter((item) => item !== domain),
                          );
                        }}
                      />
                      {CIVIL_DOMAIN_LABELS[domain as CivilDomain]}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="block text-sm text-ink-soft">
                Tags (comma separated)
                <input
                  name="tags"
                  value={tags}
                  onChange={(event) => setTags(event.target.value)}
                  placeholder="concrete, foundation, IS456"
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg px-3 text-ink"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
                <label className="block text-sm text-ink-soft">
                  Series title
                  <input
                    name="seriesTitle"
                    maxLength={SERIES_TITLE_MAX_LENGTH}
                    defaultValue={initial?.seriesTitle ?? ""}
                    placeholder="Bridge design"
                    className="mt-1 h-10 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg px-3 text-ink"
                  />
                </label>
                <label className="block text-sm text-ink-soft">
                  Part
                  <input
                    name="seriesPart"
                    type="number"
                    min={SERIES_PART_MIN}
                    max={SERIES_PART_MAX}
                    defaultValue={initial?.seriesPart ?? ""}
                    className="mt-1 h-10 w-full rounded-xl border border-line bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg px-3 text-ink"
                  />
                </label>
              </div>
              <p className="text-sm text-ink-muted">
                A series title needs a part number, such as 2. Clear both fields to take a post out of a series.
              </p>
            </div>
          ) : null}
        </div>

        {error ? (
          <AlertBanner className="mt-4" message={error} onDismiss={() => setError(null)} />
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            variant={isPublishedEdit ? "default" : "outline"}
            loading={saving}
            className={
              isPublishedEdit
                ? "bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground"
                : undefined
            }
          >
            {!saving ? <Save className="size-3.5 shrink-0" aria-hidden /> : null}
            {isPublishedEdit ? "Save changes" : "Save draft"}
          </Button>
          {!isPublishedEdit ? (
            <Button
              type="button"
              loading={saving}
              onClick={() => save("published")}
              className="bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground"
            >
              {!saving ? <Send className="size-3.5 shrink-0" aria-hidden /> : null}
              Publish
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              loading={saving}
              onClick={() => save("draft")}
              className="text-ink-muted hover:bg-hover hover:text-ink"
            >
              Revert to draft
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            loading={previewing}
            disabled={saving || previewing}
            onClick={() => void openPreview()}
          >
            Preview
          </Button>
        </div>
      </form>
      {preview ? (
        <ReadingMode
          open
          preview
          seriesLinks={false}
          exitLabel="Back to the editor"
          title={preview.title}
          subtitle={preview.subtitle || undefined}
          slug={initial?.slug ?? "draft-preview"}
          wordCount={countWords(content)}
          domains={preview.domains}
          content={content}
          series={preview.series}
          author={
            user ? { displayName: user.displayName, slug: user.slug } : undefined
          }
          showComments={false}
          onClose={() => setPreview(null)}
          onShowComments={() => setPreview(null)}
        />
      ) : null}
    </div>
  );
}
