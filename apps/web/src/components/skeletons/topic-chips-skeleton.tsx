import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function TopicChipsSkeleton() {
  return (
    <div
      className={cn(
        "-mx-4 flex gap-2 overflow-x-hidden border-b border-neutral-200 px-4 pb-4",
      )}
      aria-hidden
    >
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-8 w-20 shrink-0 rounded-full" />
      ))}
    </div>
  );
}
