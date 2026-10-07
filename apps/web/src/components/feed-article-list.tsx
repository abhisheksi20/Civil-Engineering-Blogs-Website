"use client";

import { m } from "motion/react";
import { ArticleCard, type ArticleCardData } from "@/components/article-card";
import { listItem, listStagger, motionEase } from "@/lib/motion-presets";

type FeedArticleListProps = {
  items: ArticleCardData[];
};

export function FeedArticleList({ items }: FeedArticleListProps) {
  return (
    <m.div
      initial="initial"
      animate="animate"
      variants={listStagger}
      className="pt-2"
    >
      {items.map((article) => (
        <m.div
          key={article.id}
          variants={listItem}
          transition={{ duration: 0.22, ease: motionEase }}
        >
          <ArticleCard article={article} />
        </m.div>
      ))}
    </m.div>
  );
}
