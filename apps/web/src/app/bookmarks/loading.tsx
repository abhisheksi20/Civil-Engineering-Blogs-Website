import { Skeleton } from "@/components/ui/skeleton";

export default function BookmarksLoading() {
  return (
    <div className="mx-auto max-w-3xl" aria-busy="true" aria-label="Loading bookmarks">
      <Skeleton className="h-9 w-48" />
      <div className="mt-6 space-y-6">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="border-b border-neutral-200 pb-4">
            <Skeleton className="h-7 w-full max-w-md" />
            <Skeleton className="mt-2 h-4 w-2/3 max-w-sm" />
          </div>
        ))}
      </div>
    </div>
  );
}
