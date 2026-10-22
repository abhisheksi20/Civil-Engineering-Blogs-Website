import type { Metadata } from "next";
import { cache } from "react";
import { ApiError } from "@/lib/api";
import { SITE_SHARE_IMAGE } from "@/lib/share-image";
import { serverApiFetch } from "@/lib/server-api";
import { ArticleView, type Article } from "./article-view";

const loadStory = cache(async (slug: string) => {
  return serverApiFetch<{ article: Article }>(
    `/api/articles/by-slug/${encodeURIComponent(slug)}`,
  );
});

function storyDescription(article: Pick<Article, "title" | "subtitle">): string {
  const subtitle = article.subtitle?.trim();
  if (subtitle) return subtitle.slice(0, 160);
  return article.title.slice(0, 160);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { article } = await loadStory(slug);
    const published = article.status === "published";
    return {
      title: { absolute: `${article.title} — CivBlogs` },
      description: storyDescription(article),
      robots: published
        ? { index: true, follow: true }
        : { index: false, follow: false },
      alternates: published ? { canonical: `/articles/${article.slug}` } : undefined,
      openGraph: {
        title: article.title,
        description: storyDescription(article),
        type: "article",
        images: [
          {
            url: SITE_SHARE_IMAGE,
            alt: "Workers on a construction site at sunset",
          },
        ],
      },
    };
  } catch {
    return {
      title: { absolute: "Story not found — CivBlogs" },
      robots: { index: false, follow: false },
    };
  }
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  try {
    const { article } = await loadStory(slug);
    return <ArticleView initialArticle={article} />;
  } catch (error) {
    const message =
      error instanceof ApiError ? error.message : "Failed to load article";
    return <ArticleView initialArticle={null} initialError={message} />;
  }
}
