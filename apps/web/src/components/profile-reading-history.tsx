"use client";

import { Clock, History } from "lucide-react";
import Link from "next/link";
import { m } from "motion/react";
import { useEffect, useState } from "react";
import { ArticleCard, type ArticleCardData } from "@/components/article-card";
import { ArticleFeedSkeleton } from "@/components/skeletons/article-card-skeleton";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import { listItem, listStagger, motionEase } from "@/lib/motion-presets";
import { useAuthStore } from "@/stores/auth-store";

type HistoryItem = ArticleCardData & {
  lastViewedAt: string;
  viewCount?: number;
  progress?: number;
};

function asCards(items: HistoryItem[]): HistoryItem[] {
  return items.map((item) => ({ ...item, readingProgress: item.progress ?? item.readingProgress }));
}

type ProfileReadingHistoryProps = {
  profileSlug: string;
};

function formatViewedAt(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ProfileReadingHistory({ profileSlug }: ProfileReadingHistoryProps) {
  const user = useAuthStore((s) => s.user);
  const loaded = useAuthStore((s) => s.loaded);
  const isOwner = loaded && user?.slug === profileSlug;

  const [items, setItems] = useState<HistoryItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!isOwner) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    (async () => {
      try {
        const data = await apiFetch<{
          items: HistoryItem[];
          meta: { nextCursor: string | null };
        }>("/api/users/me/reading-history?limit=20");
        if (!cancelled) {
          setItems(asCards(data.items));
          setNextCursor(data.meta.nextCursor);
          setInitialized(true);
        }
      } catch (err) {
        if (!cancelled) {
          setItems([]);
          setInitialized(true);
          if (!(err instanceof ApiError && err.status === 401)) {
            setError(err instanceof ApiError ? err.message : "Could not load reading history");
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOwner]);

  async function loadMore() {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const params = new URLSearchParams({ limit: "20", cursor: nextCursor });
      const data = await apiFetch<{
        items: HistoryItem[];
        meta: { nextCursor: string | null };
      }>(`/api/users/me/reading-history?${params.toString()}`);
      setItems((prev) => [...prev, ...asCards(data.items)]);
      setNextCursor(data.meta.nextCursor);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load more");
    } finally {
      setLoadingMore(false);
    }
  }

  if (!isOwner) return null;

  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-2 font-serif text-2xl text-ink">
        <History className="size-6 shrink-0 opacity-80" aria-hidden />
        Recently read
      </h2>
      <p className="mt-1 text-sm text-ink-muted">Stories you opened while signed in.</p>

      {error ? (
        <AlertBanner className="mt-4" message={error} variant="warning" title="History unavailable" />
      ) : null}

      {loading ? (
        <div className="mt-4">
          <ArticleFeedSkeleton count={3} />
        </div>
      ) : initialized && items.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">
          No reading history yet. Open a published article to see it here.
        </p>
      ) : (
        <m.ul
          className="mt-4 space-y-6"
          variants={listStagger}
          initial="hidden"
          animate="show"
        >
          {items.map((item) => {
            const viewed = formatViewedAt(item.lastViewedAt);
            return (
              <m.li key={`${item.id}-${item.lastViewedAt}`} variants={listItem} transition={{ ease: motionEase }}>
                {viewed ? (
                  <p className="mb-1 flex items-center gap-1 text-xs text-ink-muted">
                    <Clock className="size-3 shrink-0" aria-hidden />
                    Viewed {viewed}
                  </p>
                ) : null}
                <ArticleCard article={item} />
              </m.li>
            );
          })}
        </m.ul>
      )}

      {nextCursor && !loading ? (
        <Button
          type="button"
          variant="outline"
          className="mt-6"
          loading={loadingMore}
          onClick={() => void loadMore()}
        >
          Load more
        </Button>
      ) : null}
    </section>
  );
}
