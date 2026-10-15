"use client";

import { Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

type ProductUpdate = {
  id: string;
  title: string;
  summary: string;
  body: string;
  releasedAt: string;
  unread?: boolean;
};

function formatReleaseDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function WhatsNewPopover() {
  const user = useAuthStore((s) => s.user);
  const loaded = useAuthStore((s) => s.loaded);
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [updates, setUpdates] = useState<ProductUpdate[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const loadUpdates = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await apiFetch<{ updates: ProductUpdate[]; unreadCount: number }>(
        "/api/product-updates",
      );
      setUpdates(data.updates);
      setUnreadCount(data.unreadCount);
    } catch {
      setFetchError("Could not load updates.");
      setUpdates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loaded) void loadUpdates();
  }, [loaded, user?.id, loadUpdates]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (next) {
      await loadUpdates();
      if (user) {
        try {
          await apiFetch("/api/users/me/product-updates/ack", { method: "PATCH" });
          setUnreadCount(0);
          setUpdates((prev) => prev.map((u) => ({ ...u, unread: false })));
        } catch {
          /* badge may persist until next visit */
        }
      }
    }
  }

  const showBadge = loaded && user && unreadCount > 0;

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => void toggleOpen()}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-sm",
          "text-neutral-600 transition-colors hover:bg-neutral-900 hover:text-white",
          open && "bg-neutral-900 text-white hover:text-white",
        )}
      >
        <Sparkles className="size-4 shrink-0 opacity-90" aria-hidden />
        <span className="hidden sm:inline">What&apos;s new</span>
        {showBadge ? (
          <span
            className={cn(
              "absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center",
              "rounded-full bg-neutral-900 px-1 text-[10px] font-semibold text-white",
              open && "bg-white text-neutral-900",
            )}
            aria-label={`${unreadCount} unread updates`}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Recent product updates"
          className={cn(
            "absolute right-0 z-50 mt-2 w-[min(100vw-2rem,22rem)] rounded-lg border border-neutral-200",
            "bg-white shadow-lg",
          )}
        >
          <div className="border-b border-neutral-100 px-4 py-3">
            <p className="font-serif text-lg text-neutral-900">What&apos;s new</p>
            <p className="mt-0.5 text-xs text-neutral-500">
              Recent improvements to CivBlogs
            </p>
          </div>
          <div className="scrollbar-subtle max-h-[min(70vh,24rem)] overflow-y-auto p-2">
            {loading ? (
              <p className="px-2 py-6 text-center text-sm text-neutral-500">Loading…</p>
            ) : fetchError ? (
              <p className="px-2 py-6 text-center text-sm text-neutral-600">{fetchError}</p>
            ) : updates.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-neutral-500">
                No updates yet. Check back soon.
              </p>
            ) : (
              <ul className="space-y-1">
                {updates.map((item) => (
                  <li
                    key={item.id}
                    className={cn(
                      "rounded-md px-3 py-2.5",
                      item.unread ? "bg-neutral-50" : "bg-transparent",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-neutral-900">{item.title}</p>
                      {item.unread ? (
                        <span className="mt-0.5 shrink-0 rounded-full bg-neutral-900 px-1.5 py-0.5 text-[10px] font-medium text-white">
                          New
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      {formatReleaseDate(item.releasedAt)}
                    </p>
                    <p className="mt-1.5 text-sm leading-snug text-neutral-700">{item.summary}</p>
                    {item.body ? (
                      <p className="mt-2 text-xs leading-relaxed text-neutral-600">{item.body}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
