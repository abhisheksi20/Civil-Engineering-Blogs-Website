import { Skeleton } from "@/components/ui/skeleton";

export function WriteEditorSkeleton() {
  return (
    <div className="mx-auto max-w-2xl" aria-busy="true" aria-label="Loading editor">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-8 h-12 w-full max-w-xl" />
      <Skeleton className="mt-4 h-7 w-full max-w-md" />
      <Skeleton className="mt-10 min-h-[420px] w-full rounded-lg" />
      <div className="mt-10 flex gap-3 border-t border-neutral-200 pt-6">
        <Skeleton className="h-10 w-28 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
      </div>
    </div>
  );
}
