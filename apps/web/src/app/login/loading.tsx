import { Skeleton } from "@/components/ui/skeleton";

export default function LoginLoading() {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-neutral-200 p-6" aria-busy="true">
      <Skeleton className="h-9 w-32" />
      <Skeleton className="mt-3 h-4 w-48" />
      <div className="mt-6 space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-10 w-full rounded-full" />
      </div>
    </div>
  );
}
