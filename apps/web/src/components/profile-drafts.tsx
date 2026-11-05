"use client";

import { PenLine } from "lucide-react";
import Link from "next/link";
import { m } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArticleCard, type ArticleCardData } from "@/components/article-card";
import { ArticleFeedSkeleton } from "@/components/skeletons/article-card-skeleton";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ApiError, apiFetch } from "@/lib/api";
import { listStagger, listItem, motionEase } from "@/lib/motion-presets";
import { useAuthStore } from "@/stores/auth-store";

type ProfileDraftsProps = {
  profileSlug: string;
};

export function ProfileDrafts({ profileSlug }: ProfileDraftsProps) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const loaded = useAuthStore((s) => s.loaded);
  const [drafts, setDrafts] = useState<ArticleCardData[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isOwner = loaded && user?.slug === profileSlug;

  useEffect(() => {
    if (!isOwner) return;

    let cancelled = false;
    setDrafts(null);

    async function load() {
      try {
        const data = await apiFetch<{ items: ArticleCardData[] }>(
          "/api/articles?authorId=me&status=draft&limit=50",
        );
        if (!cancelled) {
          setDrafts(data.items);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setDrafts([]);
          if (err instanceof ApiError && err.status === 401) {
            setError(null);
          } else {
            setError(err instanceof ApiError ? err.message : "Could not load drafts");
          }
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isOwner, profileSlug, pathname]);

  if (!isOwner) return null;

  if (drafts === null) {
    return (
      <section className="mt-10">
        <h2 className="font-serif text-2xl text-ink">Drafts</h2>
        <ArticleFeedSkeleton count={2} />
      </section>
    );
  }

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-2xl text-ink">Drafts</h2>
        <Link
          href="/write"
          prefetch={false}
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink hover:underline"
        >
          <PenLine className="size-3.5 shrink-0" aria-hidden />
          New post
        </Link>
      </div>
      {error ? (
        <AlertBanner className="mt-4" message={error} variant="warning" title="Drafts unavailable" />
      ) : null}
      {drafts.length === 0 ? (
        <p className="mt-3 text-ink-muted">
          No drafts yet.{" "}
          <Link href="/write" prefetch={false} className="text-ink underline">
            Start writing
          </Link>
        </p>
      ) : (
        <m.div
          className="mt-2 space-y-4"
          initial="initial"
          animate="animate"
          variants={listStagger}
        >
          {drafts.map((article) => (
            <m.div
              key={article.id}
              variants={listItem}
              transition={{ duration: 0.22, ease: motionEase }}
            >
              <ArticleCard
                article={article}
                editHref={`/write/edit/${article.slug}`}
              />
            </m.div>
          ))}
        </m.div>
      )}
    </section>
  );
}
