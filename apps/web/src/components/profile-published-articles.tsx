"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArticleCard, type ArticleCardData } from "@/components/article-card";
import { ArticleFeedSkeleton } from "@/components/skeletons/article-card-skeleton";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ApiError, apiFetch } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

type ProfilePublishedArticlesProps = {
  profileSlug: string;
  /** Public SSR list (visitors). Owner refetches client-side. */
  items: ArticleCardData[];
};

export function ProfilePublishedArticles({
  profileSlug,
  items: serverItems,
}: ProfilePublishedArticlesProps) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const loaded = useAuthStore((s) => s.loaded);
  const isOwner = loaded && user?.slug === profileSlug;

  const [ownerItems, setOwnerItems] = useState<ArticleCardData[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOwner) return;

    let cancelled = false;
    setOwnerItems(null);

    async function load() {
      try {
        const data = await apiFetch<{ items: ArticleCardData[] }>(
          "/api/articles?authorId=me&status=published&limit=50",
        );
        if (!cancelled) {
          setOwnerItems(data.items);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setOwnerItems([]);
          setError(
            err instanceof ApiError ? err.message : "Could not load published articles",
          );
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isOwner, profileSlug, pathname]);

  if (isOwner && ownerItems === null) {
    return <ArticleFeedSkeleton count={2} />;
  }

  const list = isOwner ? (ownerItems ?? []) : serverItems;

  if (list.length === 0) {
    return <p className="mt-3 text-ink-muted">No published articles yet.</p>;
  }

  return (
    <div className="mt-2 space-y-4">
      {error ? (
        <AlertBanner
          className="mb-4"
          message={error}
          variant="warning"
          title="Could not refresh published list"
        />
      ) : null}
      {list.map((article) => (
        <ArticleCard
          key={article.id}
          article={{ ...article, status: "published" }}
          editHref={isOwner ? `/write/edit/${article.slug}` : undefined}
          editLinkLabel="Edit post"
        />
      ))}
    </div>
  );
}
