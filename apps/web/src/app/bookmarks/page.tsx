"use client";

import { Bookmark } from "lucide-react";
import Link from "next/link";
import { m } from "motion/react";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ApiError, apiFetch } from "@/lib/api";
import { fadeUp, listItem, listStagger, motionEase } from "@/lib/motion-presets";
import { useAuthStore } from "@/stores/auth-store";

type Bookmark = {
  id: string;
  title: string;
  slug: string;
  subtitle?: string;
};

function BookmarksListSkeleton() {
  return (
    <div className="mt-6 space-y-6" aria-busy="true" aria-label="Loading bookmarks">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="border-b border-neutral-200 pb-4">
          <Skeleton className="h-7 w-full max-w-md" />
          <Skeleton className="mt-2 h-4 w-2/3 max-w-sm" />
        </div>
      ))}
    </div>
  );
}

export default function BookmarksPage() {
  const user = useAuthStore((s) => s.user);
  const loaded = useAuthStore((s) => s.loaded);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [fetchState, setFetchState] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loaded || !user) return;
    let cancelled = false;
    setFetchState("loading");
    setErrorMessage(null);
    (async () => {
      try {
        const data = await apiFetch<{ bookmarks: Bookmark[] }>("/api/users/me/bookmarks");
        if (!cancelled) {
          setBookmarks(data.bookmarks);
          setFetchState("idle");
        }
      } catch (err) {
        if (!cancelled) {
          setFetchState("error");
          if (err instanceof ApiError && err.status === 401) {
            setBookmarks([]);
            setErrorMessage("Your session expired. Sign in again to view saved articles.");
          } else {
            setErrorMessage(
              err instanceof ApiError ? err.message : "Could not load bookmarks",
            );
          }
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loaded, user]);

  if (!loaded) {
    return (
      <div className="mx-auto max-w-3xl">
        <Skeleton className="h-9 w-48" />
        <BookmarksListSkeleton />
      </div>
    );
  }

  if (!user) {
    return (
      <p>
        <Link href="/login" className="text-neutral-900 underline">
          Sign in
        </Link>{" "}
        to view saved articles.
      </p>
    );
  }

  return (
    <m.div
      className="mx-auto max-w-3xl"
      initial={fadeUp.initial}
      animate={fadeUp.animate}
      transition={{ duration: 0.25, ease: motionEase }}
    >
      <h1 className="flex items-center gap-2 font-serif text-3xl">
        <Bookmark className="size-7 shrink-0 text-neutral-800" aria-hidden />
        Saved articles
      </h1>
      <div className="mt-6">
        {fetchState === "loading" ? (
          <BookmarksListSkeleton />
        ) : fetchState === "error" ? (
          <AlertBanner
            title="Couldn’t load bookmarks"
            message={errorMessage ?? "Try signing in again."}
            variant="error"
          />
        ) : bookmarks.length === 0 ? (
          <p className="text-neutral-500">No bookmarks yet.</p>
        ) : (
          <m.div initial="initial" animate="animate" variants={listStagger} className="space-y-4">
            {bookmarks.map((b) => (
              <m.div
                key={b.id}
                variants={listItem}
                transition={{ duration: 0.22, ease: motionEase }}
                className="border-b border-neutral-200 py-3"
              >
                <Link href={`/articles/${b.slug}`} className="font-serif text-xl hover:text-neutral-900">
                  {b.title}
                </Link>
                {b.subtitle ? <p className="text-sm text-neutral-500">{b.subtitle}</p> : null}
              </m.div>
            ))}
          </m.div>
        )}
      </div>
    </m.div>
  );
}
