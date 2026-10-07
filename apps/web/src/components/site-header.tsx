import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className={cn("sticky top-0 z-40 border-b border-neutral-200 bg-white")}>
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
        <Link
          href="/"
          className={cn(
            "font-serif text-2xl tracking-tight text-neutral-900",
            "hover:text-neutral-700",
          )}
        >
          CivBlogs
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
