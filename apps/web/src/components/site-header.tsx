import { PenLine } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { MobileNavMenuButton } from "@/components/mobile-nav-provider";
import { SiteNav } from "@/components/site-nav";
import { StorySearch } from "@/components/story-search";
import { ThemeToggle } from "@/components/theme-toggle";
import { WhatsNewPopover } from "@/components/whats-new-popover";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-line shadow-bar",
        "bg-surface/95 backdrop-blur-sm supports-[backdrop-filter]:bg-surface/90",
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
            "min-w-0 shrink font-serif text-xl tracking-tight text-ink sm:text-2xl",
            "transition-colors hover:text-ink-soft",
          )}
        >
          CivBlogs
        </Link>
        <Suspense fallback={<div className="h-9 min-w-0 flex-1" />}>
          <StorySearch />
        </Suspense>
        <div className="flex min-w-0 items-center justify-end gap-1 sm:gap-2 lg:gap-4">
          <Link
            href="/write"
            prefetch={false}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full lg:hidden",
              "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover hover:text-primary-foreground",
            )}
            aria-label="Write"
          >
            <PenLine className="size-4" aria-hidden />
          </Link>
          <ThemeToggle />
          <WhatsNewPopover />
          <SiteNav />
        </div>
      </div>
    </header>
  );
}
