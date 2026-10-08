import Link from "next/link";
import type { ArticleCardData } from "@/components/article-card";
import { FeedArticleList } from "@/components/feed-article-list";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";

/** Feed must reflect new publishes immediately (no ISR cache on client nav). */
export const dynamic = "force-dynamic";

async function getArticles(domain?: string, q?: string) {
  const params = new URLSearchParams();
  if (domain) params.set("domain", domain);
  if (q) params.set("q", q);
  try {
    const res = await fetch(`${API_URL}/api/articles?${params.toString()}`, {
      cache: "no-store",
    });
    if (!res.ok) return { items: [] as ArticleCardData[], meta: { total: 0 } };
    return res.json() as Promise<{ items: ArticleCardData[]; meta: { total: number } }>;
  } catch {
    return { items: [] as ArticleCardData[], meta: { total: 0 } };
  }
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const data = await getArticles(sp.domain, sp.q);

  return (
    <div>
      <section>
        {data.items.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl text-neutral-900">No stories yet</p>
            <p className="mt-2 text-neutral-500">
              Be the first to publish a civil engineering article.
            </p>
            <Link
              href="/write"
              className={cn(
                "mt-6 inline-block rounded-full bg-neutral-900 px-5 py-2 text-sm text-white",
                "hover:bg-neutral-800",
              )}
            >
              Start writing
            </Link>
          </div>
        ) : (
          <FeedArticleList items={data.items} />
        )}
      </section>
    </div>
  );
}
