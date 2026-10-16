"use client";

import type { TipTapDoc } from "@civblogs/shared";
import { BookOpen, Minus, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TipTapRenderer } from "@/components/article-editor";
import { FigureLightbox } from "@/components/figure-lightbox";
import { HeadingAnchors } from "@/components/heading-anchors";
import { SeriesNav, type ArticleSeries } from "@/components/series-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiFetch } from "@/lib/api";
import {
  READING_SIZE_KEY,
  READING_WIDTH_KEY,
  type ArticleHeading,
  type ReadingSize,
  type ReadingWidth,
  readStoredSize,
  readStoredWidth,
  readingLeftLabel,
  readingTimeLabel,
  canResume,
  stampReadingHeadings,
} from "@/lib/reading";
import { cn } from "@/lib/utils";

type NextStory = {
  slug: string;
  title: string;
};

type ReadingModeProps = {
  open: boolean;
  title: string;
  subtitle?: string;
  slug: string;
  wordCount: number;
  domains: string[];
  content: TipTapDoc;
  author?: { displayName: string; slug: string };
  series?: ArticleSeries | null;
  seriesLinks?: boolean;
  preview?: boolean;
  exitLabel?: string;
  showComments: boolean;
  initialProgress?: number | null;
  onProgress?: (progress: number) => void;
  onClose: () => void;
  onShowComments: () => void;
};

const widthClass: Record<ReadingWidth, string> = {
  narrow: "max-w-[34rem]",
  normal: "max-w-[42rem]",
  wide: "max-w-[52rem]",
};

const widthLabel: Record<ReadingWidth, string> = {
  narrow: "Narrow",
  normal: "Normal",
  wide: "Wide",
};

export function ReadingMode({
  open,
  title,
  subtitle,
  slug,
  wordCount,
  domains,
  content,
  author,
  series = null,
  seriesLinks = true,
  preview = false,
  exitLabel,
  showComments,
  initialProgress = null,
  onProgress,
  onClose,
  onShowComments,
}: ReadingModeProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const restoringRef = useRef(false);
  const [size, setSize] = useState<ReadingSize>("md");
  const [width, setWidth] = useState<ReadingWidth>("normal");
  const [progress, setProgress] = useState(0);
  const [fits, setFits] = useState(false);
  const [headings, setHeadings] = useState<ArticleHeading[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [nextStory, setNextStory] = useState<NextStory | null>(null);
  const [resumed, setResumed] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSize(readStoredSize());
    setWidth(readStoredWidth());
    setProgress(0);
    setOutlineOpen(false);
    setResumed(false);
  }, [open, slug]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const root = bodyRef.current;
    if (!root) return;
    const collect = () => {
      const next = stampReadingHeadings(root);
      setHeadings((prev) => {
        if (
          prev.length === next.length &&
          prev.every((heading, index) => heading.id === next[index]?.id && heading.text === next[index]?.text)
        ) {
          return prev;
        }
        return next;
      });
    };
    collect();
    const observer = new MutationObserver(collect);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [open, slug, content]);

  useEffect(() => {
    if (!open || initialProgress == null || !canResume(initialProgress)) return;
    const start = initialProgress;
    let stopped = false;

    function attempt() {
      const scroller = scrollerRef.current;
      if (!scroller || stopped) return false;
      const max = scroller.scrollHeight - scroller.clientHeight;
      if (max < 48) return false;
      restoringRef.current = true;
      scroller.scrollTop = max * start;
      setResumed(true);
      requestAnimationFrame(() => {
        restoringRef.current = false;
      });
      return true;
    }

    if (attempt()) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const observer = new ResizeObserver(() => {
      if (attempt()) observer.disconnect();
    });
    observer.observe(scroller);
    const timer = window.setTimeout(() => observer.disconnect(), 2500);
    return () => {
      stopped = true;
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [open, slug, initialProgress]);

  useEffect(() => {
    if (!open || preview) {
      setNextStory(null);
      return;
    }
    const domain = domains[0];
    if (!domain) {
      setNextStory(null);
      return;
    }
    let cancelled = false;
    const params = new URLSearchParams({ domain, sort: "all", limit: "20" });
    apiFetch<{ items: NextStory[] }>(`/api/articles?${params.toString()}`)
      .then((data) => {
        if (cancelled) return;
        const items = data.items ?? [];
        const index = items.findIndex((item) => item.slug === slug);
        const next = index >= 0 ? items[index + 1] : items.find((item) => item.slug !== slug);
        setNextStory(next ?? null);
      })
      .catch(() => {
        if (!cancelled) setNextStory(null);
      });
    return () => {
      cancelled = true;
    };
  }, [open, preview, slug, domains]);

  function onScroll() {
    const root = scrollerRef.current;
    if (!root) return;
    const max = root.scrollHeight - root.clientHeight;
    const fitsOnScreen = max < 48;
    setFits(fitsOnScreen);
    if (fitsOnScreen) {
      setProgress(1);
      return;
    }
    const next = root.scrollTop / max;
    setProgress(next);
    if (!restoringRef.current) onProgress?.(next);
    const line = root.getBoundingClientRect().top + 24;
    let current: string | null = null;
    for (const heading of headings) {
      const element = document.getElementById(heading.id);
      if (!element) continue;
      if (element.getBoundingClientRect().top <= line) current = heading.id;
    }
    setActiveId(current);
  }

  function chooseSize(next: ReadingSize) {
    setSize(next);
    try {
      localStorage.setItem(READING_SIZE_KEY, next);
    } catch {
      /* private mode */
    }
  }

  function cycleWidth() {
    const order: ReadingWidth[] = ["narrow", "normal", "wide"];
    const next = order[(order.indexOf(width) + 1) % order.length] ?? "normal";
    setWidth(next);
    try {
      localStorage.setItem(READING_WIDTH_KEY, next);
    } catch {
      /* private mode */
    }
  }

  function jumpTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setOutlineOpen(false);
  }

  if (!open) return null;

  const timeLabel = fits ? readingTimeLabel(wordCount) : readingLeftLabel(wordCount, progress);
  const seriesNext = series?.parts.find(
    (part) => !part.current && part.part != null && part.part > series.part,
  );
  const following = preview
    ? null
    : seriesNext
      ? { slug: seriesNext.slug, title: seriesNext.title, kicker: "Next in this series" }
      : nextStory
        ? { slug: nextStory.slug, title: nextStory.title, kicker: "Next story" }
        : null;

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-bg text-ink"
      role="dialog"
      aria-modal="true"
      aria-label={`Reading ${title}`}
    >
      <div className="h-1 w-full bg-progress-track" aria-hidden>
        <div className="h-full bg-progress" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <div className="flex flex-wrap items-center gap-1 border-b border-line bg-surface px-3 py-2 sm:gap-2">
        <button
          type="button"
          onClick={onClose}
          className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
            "text-ink-muted hover:bg-hover hover:text-ink",
          )}
          aria-label="Exit reading mode"
        >
          <X className="size-4" aria-hidden />
        </button>
        <p className="min-w-0 flex-1 truncate text-sm text-ink">{title}</p>
        {timeLabel ? (
          <p className="px-1 text-xs text-ink-muted" aria-live="polite">
            {timeLabel}
          </p>
        ) : null}
        <ThemeToggle />
        <button
          type="button"
          onClick={() => setOutlineOpen((openOutline) => !openOutline)}
          aria-expanded={outlineOpen}
          aria-controls="reading-outline"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm",
            outlineOpen
              ? "bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground"
              : "text-ink-muted hover:bg-hover hover:text-ink",
          )}
        >
          <BookOpen className="size-3.5" aria-hidden />
          Contents
        </button>
        <div className="flex items-center" role="group" aria-label="Text size">
          <button
            type="button"
            aria-label="Smaller text"
            disabled={size === "sm"}
            onClick={() => chooseSize(size === "lg" ? "md" : "sm")}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full text-ink-muted",
              "hover:bg-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-40",
            )}
          >
            <Minus className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Larger text"
            disabled={size === "lg"}
            onClick={() => chooseSize(size === "sm" ? "md" : "lg")}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full text-ink-muted",
              "hover:bg-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-40",
            )}
          >
            <Plus className="size-3.5" aria-hidden />
          </button>
        </div>
        <button
          type="button"
          onClick={cycleWidth}
          aria-label={`Column width ${widthLabel[width]}. Change column width.`}
          className={cn(
            "rounded-full px-3 py-1.5 text-sm text-ink-muted",
            "hover:bg-hover hover:text-ink",
          )}
        >
          {widthLabel[width]}
        </button>
      </div>
      {outlineOpen ? (
        <nav
          id="reading-outline"
          aria-label="Headings"
          className="max-h-64 overflow-y-auto border-b border-line bg-surface px-4 py-3"
        >
          {headings.length === 0 ? (
            <p className="text-sm text-ink-muted">This story has no headings.</p>
          ) : (
            <ul className="mx-auto max-w-2xl space-y-1">
              {headings.map((heading) => (
                <li key={heading.id} className={heading.level === 3 ? "pl-4" : undefined}>
                  <button
                    type="button"
                    onClick={() => jumpTo(heading.id)}
                    className={cn(
                      "w-full rounded-md px-2 py-1.5 text-left text-sm",
                      activeId === heading.id
                        ? "bg-hover text-ink"
                        : "text-ink-muted hover:bg-hover hover:text-ink",
                    )}
                  >
                    {heading.text}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </nav>
      ) : null}
      <div ref={scrollerRef} onScroll={onScroll} className="scrollbar-subtle min-h-0 flex-1 overflow-y-auto">
        <article className={cn("mx-auto px-5 py-10 sm:px-6", widthClass[width])}>
          <h1 className="font-serif text-4xl leading-tight text-ink">{title}</h1>
          {subtitle ? <p className="mt-3 text-xl text-ink-muted">{subtitle}</p> : null}
          {author ? (
            <p className="mt-4 text-sm text-ink-muted">
              <Link href={`/u/${author.slug}`} className="font-medium text-ink hover:underline">
                {author.displayName}
              </Link>
            </p>
          ) : null}
          {series ? (
            <p className="mt-2 text-sm text-ink-muted">
              {series.title} · Part {series.part} of {series.total}
            </p>
          ) : null}
          {resumed ? (
            <p className="mt-3 text-sm text-ink-muted">Picked up where you left off.</p>
          ) : null}
            <FigureLightbox>
            <div
              ref={bodyRef}
              data-reading-size={size}
              className="reading-prose mt-8"
            >
              <TipTapRenderer content={content} />
              <HeadingAnchors rootRef={bodyRef} active={open} />
            </div>
          </FigureLightbox>
          {series ? <SeriesNav series={series} links={seriesLinks} /> : null}
          {following ? (
            <div className="mt-16 border-t border-line pt-8">
              <p className="text-xs uppercase tracking-wide text-ink-muted">{following.kicker}</p>
              <Link
                href={`/articles/${following.slug}`}
                className="mt-2 block font-serif text-2xl leading-snug text-ink hover:underline"
              >
                {following.title}
              </Link>
            </div>
          ) : null}
          <button
            type="button"
            onClick={showComments ? onShowComments : onClose}
            className="mt-8 text-sm text-ink-muted hover:text-ink"
          >
            {exitLabel ?? (showComments ? "Exit reading mode to see comments" : "Exit reading mode")}
          </button>
        </article>
      </div>
    </div>
  );
}
