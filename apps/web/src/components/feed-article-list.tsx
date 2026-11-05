"use client";

import { m } from "motion/react";
import { useEffect, useState } from "react";
import { ArticleCard, type ArticleCardData } from "@/components/article-card";
import { apiFetch } from "@/lib/api";
import { listItem, listStagger, motionEase } from "@/lib/motion-presets";
import { useAuthStore } from "@/stores/auth-store";

type FeedArticleListProps = {
  items: ArticleCardData[];
};

export function FeedArticleList({ items }: FeedArticleListProps) {
  const user = useAuthStore((s) => s.user);
  const [progressBySlug, setProgressBySlug] = useState<Map<string, number>>(new Map());

  useEffect(() => {
    if (!user) {
      setProgressBySlug(new Map());
      return;
    }
    let cancelled = false;
    apiFetch<{ items: { slug: string; progress?: number }[] }>("/api/users/me/reading-history?limit=50")
      .then((data) => {
        if (cancelled) return;
        setProgressBySlug(new Map(data.items.map((item) => [item.slug, item.progress ?? 0])));
      })
      .catch(() => {
        if (!cancelled) setProgressBySlug(new Map());
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  return (
    <m.div
      initial="initial"
      animate="animate"
      variants={listStagger}
      className="space-y-4 pt-2"
    >
      {items.map((article) => (
        <m.div
          key={article.id}
          variants={listItem}
          transition={{ duration: 0.22, ease: motionEase }}
        >
          <ArticleCard
            article={{ ...article, readingProgress: progressBySlug.get(article.slug) }}
          />
        </m.div>
      ))}
    </m.div>
  );
}
