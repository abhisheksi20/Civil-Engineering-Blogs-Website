import Link from "next/link";
import { redirect } from "next/navigation";
import type { ArticleCardData } from "@/components/article-card";
import { FeedArticleList } from "@/components/feed-article-list";
import { API_URL, ApiError } from "@/lib/api";
import { serverApiFetch } from "@/lib/server-api";
import { cn } from "@/lib/utils";

const FEED_PAGE_SIZE = 20;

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

function parsePage(value?: string): number {
  if (!value || !/^\d+$/.test(value)) return 1;
  const page = Number(value);
  return page >= 1 ? page : 1;
}

function feedHref(sort: FeedSort, domain?: string, q?: string, page = 1): string {
  const params = new URLSearchParams();
  if (domain) params.set("domain", domain);
  if (q) params.set("q", q);
  if (sort !== "latest") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

type FeedResponse = {
  items: ArticleCardData[];
  meta: { total: number; totalPages: number };
  needsAuth?: boolean;
};

function emptyFeed(needsAuth = false): FeedResponse {
  return { items: [], meta: { total: 0, totalPages: 1 }, needsAuth };
}

async function getArticles(sort: FeedSort, domain: string | undefined, q: string | undefined, page: number) {
  const params = new URLSearchParams();
  params.set("sort", sort);
  params.set("page", String(page));
  params.set("limit", String(FEED_PAGE_SIZE));
  if (domain) params.set("domain", domain);
  if (q) params.set("q", q);
  const path = `/api/articles?${params.toString()}`;
  if (sort === "following") {
    try {
      return await serverApiFetch<FeedResponse>(path);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return emptyFeed(true);
      return emptyFeed();
    }
  }
  try {
    const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!res.ok) return emptyFeed();
    return res.json() as Promise<FeedResponse>;
  } catch {
    return emptyFeed();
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

function pageLinkClass(enabled: boolean) {
  return cn(
    "rounded-full border border-line px-4 py-2 text-sm",
    enabled
      ? "text-ink hover:bg-primary hover:text-primary-foreground"
      : "text-ink-muted",
  );
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string; q?: string; sort?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const sort = parseSort(sp.sort);
  const query = sp.q?.trim() ?? "";
  const page = parsePage(sp.page);
  if (sp.page !== undefined && (sp.page !== String(page) || page === 1)) {
    redirect(feedHref(sort, sp.domain, query || undefined, page));
  }
  const data = await getArticles(sort, sp.domain, query || undefined, page);
  const totalPages = Math.max(1, data.meta?.totalPages ?? 1);
  if (page > totalPages) {
    redirect(feedHref(sort, sp.domain, query || undefined, totalPages));
  }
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
                  "mt-6 inline-block rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground shadow-sm",
                  "hover:bg-primary-hover hover:text-primary-foreground",
                )}
              >
                Sign in
              </Link>
            ) : query ? null : (
              <Link
                href="/write"
                prefetch={false}
                className={cn(
                  "mt-6 inline-block rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground shadow-sm",
                  "hover:bg-primary-hover hover:text-primary-foreground",
                )}
              >
                Start writing
              </Link>
            )}
          </div>
        ) : (
          <>
            <FeedArticleList items={data.items} />
            {totalPages > 1 ? (
              <nav aria-label="Story pages" className="mt-8 flex items-center justify-between gap-3">
                {page > 1 ? (
                  <Link
                    href={feedHref(sort, sp.domain, query || undefined, page - 1)}
                    className={pageLinkClass(true)}
                  >
                    Previous
                  </Link>
                ) : (
                  <span className={pageLinkClass(false)}>Previous</span>
                )}
                <p className="text-sm text-ink-muted">
                  Page {page} of {totalPages}
                </p>
                {page < totalPages ? (
                  <Link
                    href={feedHref(sort, sp.domain, query || undefined, page + 1)}
                    className={pageLinkClass(true)}
                  >
                    Next
                  </Link>
                ) : (
                  <span className={pageLinkClass(false)}>Next</span>
                )}
              </nav>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
