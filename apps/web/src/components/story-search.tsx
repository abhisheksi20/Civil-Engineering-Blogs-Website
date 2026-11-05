"use client";

import { Loader2, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useRef, useState, useTransition } from "react";

const SEARCH_MAX = 200;
const DEBOUNCE_MS = 300;
/** Keep the spinner up long enough to see, even when results return quickly. */
const SPINNER_MIN_MS = 400;

export function StorySearch() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const paramKey = params.toString();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [searching, setSearching] = useState(false);
  const [isPending, startTransition] = useTransition();
  const searchStarted = useRef(0);

  useEffect(() => {
    const fromUrl = params.get("q") ?? "";
    setQ((current) => {
      const focused = document.activeElement?.id === "story-search";
      if (focused && current.trim() !== fromUrl.trim()) return current;
      return fromUrl;
    });
    const remaining = Math.max(0, SPINNER_MIN_MS - (Date.now() - searchStarted.current));
    const timer = window.setTimeout(() => setSearching(false), remaining);
    return () => window.clearTimeout(timer);
    // paramKey is the URL search string; params is read from that same render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramKey]);

  useEffect(() => {
    const query = q.trim().slice(0, SEARCH_MAX);
    const current = new URLSearchParams(paramKey);
    const urlQuery = current.get("q")?.trim() ?? "";
    const onHome = pathname === "/";
    if (query === urlQuery && (onHome || query === "")) return;
    if (!query && !onHome && !urlQuery) return;

    const timer = window.setTimeout(() => {
      const next = new URLSearchParams();
      if (onHome) {
        const domain = current.get("domain");
        const sort = current.get("sort");
        if (domain) next.set("domain", domain);
        if (sort === "trending" || sort === "all" || sort === "following") {
          next.set("sort", sort);
        }
      }
      if (query) next.set("q", query);
      const href = next.size > 0 ? `/?${next.toString()}` : "/";
      const here = `${pathname}${paramKey ? `?${paramKey}` : ""}`;
      if (here === href) return;

      searchStarted.current = Date.now();
      setSearching(true);
      startTransition(() => {
        if (onHome) router.replace(href);
        else router.push(href);
      });
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [q, pathname, paramKey, router, startTransition]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
  }

  const pending = searching || isPending;

  return (
    <form role="search" onSubmit={onSubmit} className="min-w-0 flex-1" aria-busy={pending}>
      <label htmlFor="story-search" className="sr-only">
        Search stories
      </label>
      <div className="relative">
        {pending ? (
          <Loader2
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 animate-spin text-ink-muted"
            aria-hidden
          />
        ) : (
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
            aria-hidden
          />
        )}
        <input
          id="story-search"
          type="text"
          role="searchbox"
          autoComplete="off"
          maxLength={SEARCH_MAX}
          value={q}
          onChange={(event) => setQ(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
          placeholder="Search titles, subtitles, tags, writers"
          aria-busy={pending}
          className="h-9 w-full rounded-xl border border-line bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        />
        <span className="sr-only" aria-live="polite">
          {pending ? "Searching stories" : ""}
        </span>
      </div>
    </form>
  );
}
