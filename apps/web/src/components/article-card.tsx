import { Clock, Heart, Pencil, Eye } from "lucide-react";
import Link from "next/link";
import { CIVIL_DOMAIN_LABELS, isSafeHref, type CivilDomain } from "@civblogs/shared";
import { canResume, readingTimeLabel } from "@/lib/reading";
import { cn } from "@/lib/utils";

export type ArticleCardData = {
  id: string;
  title: string;
  subtitle?: string;
  slug: string;
  domains: string[];
  tags?: string[];
  contentType: string;
  coverImage?: { url: string } | null;
  wordCount?: number;
  viewCount?: number;
  likeCount?: number;
  publishedAt?: string | null;
  updatedAt?: string | null;
  status?: "draft" | "published";
  seriesTitle?: string | null;
  seriesPart?: number | null;
  author?: {
    displayName: string;
    slug: string;
  };
  readingProgress?: number | null;
};

function formatDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function readTime(wordCount?: number) {
  return readingTimeLabel(wordCount ?? 0);
}

function coverSrc(cover?: { url?: string } | null): string | null {
  const url = cover?.url?.trim() ?? "";
  if (!url || !isSafeHref(url) || !url.toLowerCase().startsWith("https://")) return null;
  return url;
}

type ArticleCardProps = {
  article: ArticleCardData;
  /** When set, shows a primary action to open the write editor (e.g. on profile). */
  editHref?: string;
  editLinkLabel?: string;
};

export function ArticleCard({
  article,
  editHref,
  editLinkLabel = "Continue writing",
}: ArticleCardProps) {
  const domain = article.domains[0];
  const isDraft = article.status === "draft";
  const dateLabel = formatDate(
    isDraft ? (article.updatedAt ?? article.publishedAt) : article.publishedAt,
  );
  const readLabel = readTime(article.wordCount);
  const iconMeta = "size-3.5 shrink-0 opacity-70";
  const cover = coverSrc(article.coverImage);

  return (
    <article
      className={cn(
        "rounded-xl border border-line bg-surface p-5 shadow-elevate transition-shadow duration-200 hover:shadow-elevate-hover sm:p-6",
      )}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
        {isDraft ? (
          <span
            className={cn(
              "rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide",
              "text-primary-foreground",
            )}
          >
            Draft
          </span>
        ) : null}
        {domain ? (
          <Link
            href={`/?domain=${domain}`}
            className={cn("hover:text-ink hover:underline")}
          >
            {CIVIL_DOMAIN_LABELS[domain as CivilDomain] ?? domain}
          </Link>
        ) : null}
        <span className="capitalize">{article.contentType.replaceAll("_", " ")}</span>
        {article.seriesTitle && article.seriesPart ? (
          <span>
            Part {article.seriesPart} · {article.seriesTitle}
          </span>
        ) : null}
      </div>

      <h2 className={cn("font-serif text-[1.65rem] leading-snug text-ink")}>
        <Link
          href={`/articles/${article.slug}`}
          className={cn("transition-colors hover:text-ink-muted")}
        >
          {article.title}
        </Link>
      </h2>

      {article.subtitle ? (
        <p className={cn("mt-2 line-clamp-2 text-[1.05rem] leading-relaxed text-ink-muted")}>
          {article.subtitle}
        </p>
      ) : null}

      {cover ? (
        <Link href={`/articles/${article.slug}`} className="mt-4 block">
          {/* Cover size comes from the file; the list shows one picture. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover}
            alt={article.title}
            className="max-h-72 w-full rounded-xl object-cover"
          />
        </Link>
      ) : null}

      <div className={cn("mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted")}>
        {article.author ? (
          <Link
            href={`/u/${article.author.slug}`}
            className={cn("font-medium text-ink hover:underline")}
          >
            {article.author.displayName}
          </Link>
        ) : null}
        {dateLabel ? <span>{dateLabel}</span> : null}
        {canResume(article.readingProgress) ? (
          <span className="font-medium text-ink">Continue</span>
        ) : null}
        {readLabel ? (
          <span className="inline-flex items-center gap-1">
            <Clock className={iconMeta} aria-hidden />
            {readLabel}
          </span>
        ) : null}
        {article.likeCount != null && article.likeCount > 0 ? (
          <span className="inline-flex items-center gap-1">
            <Heart className={iconMeta} aria-hidden />
            {article.likeCount}
          </span>
        ) : null}
        {article.viewCount != null && article.viewCount > 0 ? (
          <span className="inline-flex items-center gap-1">
            <Eye className={iconMeta} aria-hidden />
            {article.viewCount}
          </span>
        ) : null}
      </div>

      {editHref ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={editHref}
            prefetch={false}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-sm text-primary-foreground shadow-sm",
              "transition-colors hover:bg-primary-hover hover:text-primary-foreground",
            )}
          >
            <Pencil className="size-3.5 shrink-0" aria-hidden />
            {editLinkLabel}
          </Link>
          <Link
            href={`/articles/${article.slug}`}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-sm",
              "text-ink-soft transition-colors hover:bg-hover hover:text-ink",
            )}
          >
            <Eye className="size-3.5 shrink-0" aria-hidden />
            {article.status === "draft" ? "Preview" : "View"}
          </Link>
        </div>
      ) : null}
    </article>
  );
}
