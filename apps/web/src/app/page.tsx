import Link from "next/link";
import type { ArticleCardData } from "@/components/article-card";
import { FeedArticleList } from "@/components/feed-article-list";
import { API_URL, ApiError } from "@/lib/api";
import { serverApiFetch } from "@/lib/server-api";
import { cn } from "@/lib/utils";

/** Feed must reflect new publishes immediately (no ISR cache on client nav). */
export const dynamic = "force-dynamic";

type FeedSort = "latest" | "trending" | "all" | "following";

const SORTS: { id: FeedSort; label: string }[] = [
  { id: "latest", label: "Latest" },
  { id: "trending", label: "Trending" },
  { id: "following", label: "Following" },
  { id: "all", label: "All" },
];

function parseSort(value?: string): FeedSort {
  if (value === "trending" || value === "all" || value === "latest" || value === "following") return value;
  return "latest";
}

function feedHref(sort: FeedSort, domain?: string, q?: string): string {
  const params = new URLSearchParams();
  if (domain) params.set("domain", domain);
  if (q) params.set("q", q);
  if (sort !== "latest") params.set("sort", sort);
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

async function getArticles(sort: FeedSort, domain?: string, q?: string) {
  const params = new URLSearchParams();
  params.set("sort", sort);
  if (domain) params.set("domain", domain);
  if (q) params.set("q", q);
  const path = `/api/articles?${params.toString()}`;
  if (sort === "following") {
    try {
      return await serverApiFetch<{ items: ArticleCardData[]; meta: { total: number } }>(path);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        return { items: [] as ArticleCardData[], meta: { total: 0 }, needsAuth: true };
      }
      return { items: [] as ArticleCardData[], meta: { total: 0 } };
    }
  }
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!res.ok) return { items: [] as ArticleCardData[], meta: { total: 0 } };
    return res.json() as Promise<{ items: ArticleCardData[]; meta: { total: number } }>;
  } catch {
    return { items: [] as ArticleCardData[], meta: { total: 0 } };
  }
}

function emptyCopy(sort: FeedSort, needsAuth: boolean): { title: string; body: string } {
  if (needsAuth) {
    return {
      title: "Sign in to follow writers",
      body: "Following shows new stories from people you follow.",
    };
  }
  if (sort === "following") {
    return {
      title: "No stories from people you follow",
      body: "Follow a writer from a story, then their new work shows up here.",
    };
  }
  if (sort === "trending") {
    return {
      title: "Nothing is trending this week",
      body: "Stories published in the last 7 days show up here once someone reads, likes, or comments.",
    };
  }
  if (sort === "latest") {
    return {
      title: "No stories from the last 7 days",
      body: "Open All to read the full archive, or publish something new.",
    };
  }
  return {
    title: "No stories yet",
    body: "Be the first to publish a civil engineering article.",
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string; q?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const sort = parseSort(sp.sort);
  const query = sp.q?.trim() ?? "";
  const data = await getArticles(sort, sp.domain, query || undefined);
  const needsAuth = "needsAuth" in data && data.needsAuth === true;
  const empty = query
    ? {
        title: "No matching stories",
        body: `Nothing in titles, subtitles, tags, or writer names matches “${query}”.`,
      }
    : emptyCopy(sort, needsAuth);

  return (
    <div>
      <nav aria-label="Story order" className="flex flex-wrap gap-2">
        {SORTS.map((item) => {
          const active = item.id === sort;
          return (
            <Link
              key={item.id}
              href={feedHref(item.id, sp.domain, query || undefined)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm transition-colors",
                active
                  ? "bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground"
                  : "text-ink-muted hover:bg-primary hover:text-primary-foreground",
              )}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <section>
        {data.items.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl text-ink">{empty.title}</p>
            <p className="mt-2 text-ink-muted">{empty.body}</p>
            {needsAuth ? (
              <Link
                href={`/login?next=${encodeURIComponent("/?sort=following")}`}
                className={cn(
                  "mt-6 inline-block rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground",
                  "hover:bg-primary-hover hover:text-primary-foreground",
                )}
              >
                Sign in
              </Link>
            ) : query ? null : (
              <Link
                href="/write"
                className={cn(
                  "mt-6 inline-block rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground",
                  "hover:bg-primary-hover hover:text-primary-foreground",
                )}
              >
                Start writing
              </Link>
            )}
          </div>
        ) : (
          <FeedArticleList items={data.items} />
        )}
      </section>
    </div>
  );
}
