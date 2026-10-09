import { PenLine } from "lucide-react";
import Link from "next/link";
import { MobileNavMenuButton } from "@/components/mobile-nav-provider";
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
          "mx-auto flex w-full max-w-6xl items-center gap-2 px-3 sm:gap-4 sm:px-4",
          "py-3 sm:py-4",
        )}
      >
        <MobileNavMenuButton />
        <Link
          href="/"
          className={cn(
            "min-w-0 shrink font-serif text-xl tracking-tight text-neutral-900 sm:text-2xl",
            "transition-colors hover:text-neutral-700",
          )}
        >
          CivBlogs
        </Link>
        <div className="ml-auto flex min-w-0 items-center justify-end gap-1 sm:gap-2 lg:gap-4">
          <Link
            href="/write"
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full lg:hidden",
              "bg-neutral-900 text-white hover:bg-neutral-800 hover:text-white",
            )}
            aria-label="Write"
          >
            <PenLine className="size-4" aria-hidden />
          </Link>
          <WhatsNewPopover />
          <SiteNav />
        </div>
      </div>
    </header>
  );
}
