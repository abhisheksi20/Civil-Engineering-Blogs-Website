"use client";

import {
  CIVIL_DOMAINS,
  CIVIL_DOMAIN_LABELS,
  CONTENT_TYPES,
  CONTENT_TYPE_LABELS,
  type CivilDomain,
  type ContentType,
  type TipTapDoc,
} from "@civblogs/shared";
import { Save, Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  ArticleEditor,
  isEmptyTipTapDoc,
} from "@/components/article-editor";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import { notifyFromError } from "@/lib/notify";
import { cn } from "@/lib/utils";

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
};

type WriteArticleFormProps = {
  mode: "create" | "edit";
  initial?: WriteArticleInitial;
};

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
  const [wordCount, setWordCount] = useState(initial?.content ? 0 : 0);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(true);

  /** `keep` = save fields only; do not change publish state (edit published posts). */
  async function save(
    intent: "draft" | "published" | "keep",
    e?: FormEvent,
  ) {
    e?.preventDefault();

    const form = document.getElementById(formId) as HTMLFormElement | null;
    if (!form) return;
    const data = new FormData(form);
    const title = String(data.get("title") ?? "").trim();
    const domains = data.getAll("domains") as string[];
    const tags = String(data.get("tags") ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (!title) {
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

    setSaving(true);
    setError(null);

    const payload: Record<string, unknown> = {
      title,
      subtitle: String(data.get("subtitle") ?? "").trim() || undefined,
      content,
      domains,
      tags,
      contentType: data.get("contentType"),
    };
    if (intent === "draft") payload.status = "draft";
    if (intent === "published") payload.status = "published";

    try {
      if (isEdit) {
        const result = await apiFetch<{ article: { slug: string } }>(
          `/api/articles/${initial.articleId}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          },
        );
        router.refresh();
        router.push(`/articles/${result.article.slug}`);
      } else {
        const result = await apiFetch<{ article: { slug: string } }>("/api/articles", {
          method: "POST",
          body: JSON.stringify(payload),
        });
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

  return (
    <div className="mx-auto max-w-2xl">
      {isEdit ? (
        <p className="mb-4 text-sm text-neutral-500">
          <Link href={`/articles/${initial.slug}`} className="text-neutral-900 hover:underline">
            ← Back to preview
          </Link>
        </p>
      ) : null}

      <div className="mb-6 flex items-baseline justify-between gap-3">
        <p className="text-sm text-neutral-500">
          {isEdit ? "Editing" : "New post"}
          {isEdit ? ` · ${initial.status === "published" ? "Published" : "Draft"}` : null} ·{" "}
          {wordCount} words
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
          defaultValue={initial?.title}
          placeholder="Title"
          className={cn(
            "w-full bg-transparent font-serif text-4xl leading-tight text-neutral-900",
            "outline-none placeholder:text-neutral-300",
          )}
        />
        <input
          name="subtitle"
          defaultValue={initial?.subtitle}
          placeholder="Subtitle (optional)"
          className={cn(
            "mt-3 w-full bg-transparent text-xl text-neutral-600 outline-none",
            "placeholder:text-neutral-300",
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

        <div className="mt-10 border-t border-neutral-200 pt-6">
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            className={cn(
              "text-sm font-medium text-neutral-900",
              "hover:text-neutral-600",
            )}
          >
            {settingsOpen ? "Hide post settings" : "Post settings"}
          </button>

          {settingsOpen ? (
            <div className="mt-4 space-y-5">
              <label className="block text-sm text-neutral-700">
                Content type
                <select
                  name="contentType"
                  defaultValue={initial?.contentType ?? "article"}
                  className="mt-1 h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-neutral-900"
                >
                  {CONTENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {CONTENT_TYPE_LABELS[type as ContentType]}
                    </option>
                  ))}
                </select>
              </label>

              <fieldset>
                <legend className="text-sm text-neutral-700">
                  Domains (pick at least one)
                </legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {CIVIL_DOMAINS.map((domain) => (
                    <label
                      key={domain}
                      className="flex items-center gap-2 text-sm text-neutral-700"
                    >
                      <input
                        type="checkbox"
                        name="domains"
                        value={domain}
                        defaultChecked={initial?.domains.includes(domain)}
                      />
                      {CIVIL_DOMAIN_LABELS[domain as CivilDomain]}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="block text-sm text-neutral-700">
                Tags (comma separated)
                <input
                  name="tags"
                  defaultValue={initial?.tags.join(", ")}
                  placeholder="concrete, foundation, IS456"
                  className="mt-1 h-10 w-full rounded-md border border-neutral-200 bg-white px-3"
                />
              </label>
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
                ? "bg-neutral-900 text-white hover:bg-neutral-800 hover:text-white"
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
              className="bg-neutral-900 text-white hover:bg-neutral-800 hover:text-white"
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
              className="text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
            >
              Revert to draft
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
