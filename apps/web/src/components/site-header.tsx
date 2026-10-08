import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { WhatsNewPopover } from "@/components/whats-new-popover";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-neutral-200",
        "bg-white/95 backdrop-blur-sm supports-[backdrop-filter]:bg-white/90",
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-4",
          "py-3 sm:py-4",
        )}
      >
        <Link
          href="/"
          className={cn(
            "shrink-0 font-serif text-xl tracking-tight text-neutral-900 sm:text-2xl",
            "transition-colors hover:text-neutral-700",
          )}
        >
          CivBlogs
        </Link>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-4">
          <WhatsNewPopover />
          <SiteNav />
        </div>
      </div>
    </header>
  );
}
