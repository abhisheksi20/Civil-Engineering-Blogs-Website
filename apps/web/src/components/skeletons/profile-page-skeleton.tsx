import { ArticleFeedSkeleton } from "@/components/skeletons/article-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export function ProfilePageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading profile">
      <Skeleton className="h-10 w-64 max-w-full" />
      <Skeleton className="mt-3 h-5 w-80 max-w-full" />
      <Skeleton className="mt-4 h-4 w-full max-w-lg" />
      <Skeleton className="mt-2 h-4 w-2/3 max-w-md" />
      <Skeleton className="mt-10 h-8 w-48" />
      <ArticleFeedSkeleton count={2} />
    </div>
  );
}
