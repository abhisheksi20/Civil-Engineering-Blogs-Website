import type { MetadataRoute } from "next";
import { API_URL } from "@/lib/api";
import { siteOrigin } from "@/lib/site-origin";

type ListedStory = {
  slug: string;
  updatedAt: string;
  status: string;
  author?: { slug: string };
};

type ListResponse = {
  items: ListedStory[];
  meta: { page: number; totalPages: number };
};

const PAGE_SIZE = 50;
const MAX_PAGES = 40;

async function publishedStories(): Promise<ListedStory[]> {
  const stories: ListedStory[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const url = `${API_URL}/api/articles?status=published&sort=all&page=${page}&limit=${PAGE_SIZE}`;
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) break;
    const data = (await response.json()) as ListResponse;
    for (const item of data.items ?? []) {
      if (item.status === "published" && item.slug) stories.push(item);
    }
    if (page >= (data.meta?.totalPages ?? 1)) break;
  }
  return stories;
}

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  let stories: ListedStory[] = [];
  try {
    stories = await publishedStories();
  } catch {
    stories = [];
  }

  const profiles = [...new Set(stories.map((story) => story.author?.slug).filter(Boolean))] as string[];

  return [
    { url: `${origin}/`, changeFrequency: "daily", priority: 1 },
    ...stories.map((story) => ({
      url: `${origin}/articles/${story.slug}`,
      lastModified: story.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...profiles.map((slug) => ({
      url: `${origin}/u/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
  ];
}
