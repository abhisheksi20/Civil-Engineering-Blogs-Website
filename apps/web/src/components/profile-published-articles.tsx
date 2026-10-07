"use client";

import { ArticleCard, type ArticleCardData } from "@/components/article-card";
import { useAuthStore } from "@/stores/auth-store";

type ProfilePublishedArticlesProps = {
  profileSlug: string;
  items: ArticleCardData[];
};

export function ProfilePublishedArticles({
  profileSlug,
  items,
}: ProfilePublishedArticlesProps) {
  const user = useAuthStore((s) => s.user);
  const loaded = useAuthStore((s) => s.loaded);
  const isOwner = loaded && user?.slug === profileSlug;

  if (items.length === 0) {
    return <p className="mt-3 text-neutral-500">No published articles yet.</p>;
  }

  return (
    <div className="mt-2">
      {items.map((article) => (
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
