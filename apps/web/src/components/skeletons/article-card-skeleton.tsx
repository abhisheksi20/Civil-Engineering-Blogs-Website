import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function ArticleCardSkeleton() {
  return (
    <article className={cn("border-b border-neutral-200 py-8 first:pt-2")} aria-hidden>
      <div className="mb-2 flex gap-2">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-5 w-16" />
      </div>
      <Skeleton className="h-8 w-[min(100%,28rem)]" />
      <Skeleton className="mt-3 h-5 w-full max-w-md" />
      <Skeleton className="mt-2 h-5 w-2/3 max-w-sm" />
      <div className="mt-4 flex gap-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-16" />
      </div>
    </article>
  );
}

export function ArticleFeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading articles">
      {Array.from({ length: count }, (_, i) => (
        <ArticleCardSkeleton key={i} />
      ))}
    </div>
  );
}
