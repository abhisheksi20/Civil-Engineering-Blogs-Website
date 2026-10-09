"use client";

import {
  CIVIL_DOMAINS,
  CIVIL_DOMAIN_LABELS,
  type CivilDomain,
} from "@civblogs/shared";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

type FollowedUser = {
  id: string;
  displayName: string;
  slug: string;
  headline?: string;
};

function sidebarLinkClass(active: boolean) {
  return cn(
    "block rounded-md px-2.5 py-2 text-sm transition-colors sm:py-1.5",
    active
      ? "bg-neutral-900 text-white hover:bg-neutral-800 hover:text-white"
      : "text-neutral-600 hover:bg-neutral-900 hover:text-white",
  );
}

type SidebarNavProps = {
  onNavigate?: () => void;
};

export function SidebarNav({ onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const loaded = useAuthStore((s) => s.loaded);
  const activeDomain = pathname === "/" ? searchParams.get("domain") : null;
  const onHomeFeed = pathname === "/";

  const [following, setFollowing] = useState<FollowedUser[]>([]);
  const [followingLoaded, setFollowingLoaded] = useState(false);

  useEffect(() => {
    if (!loaded || !user) {
      setFollowing([]);
      setFollowingLoaded(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<{ users: FollowedUser[] }>("/api/users/me/follows");
        if (!cancelled) setFollowing(data.users);
      } catch {
        if (!cancelled) setFollowing([]);
      } finally {
        if (!cancelled) setFollowingLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loaded, user?.id]);

  return (
    <nav className="space-y-6" aria-label="Feed and topics">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Feed
        </h2>
        <ul className="mt-2 space-y-0.5">
          <li>
            <Link
              href="/"
              onClick={onNavigate}
              className={sidebarLinkClass(onHomeFeed && !activeDomain)}
            >
              All stories
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Topics
        </h2>
        <ul className="scrollbar-subtle mt-2 max-h-[min(50vh,20rem)] space-y-0.5 overflow-y-auto pr-1 lg:max-h-[min(50vh,20rem)]">
          {CIVIL_DOMAINS.map((domain) => (
            <li key={domain}>
              <Link
                href={`/?domain=${domain}`}
                onClick={onNavigate}
                className={sidebarLinkClass(activeDomain === domain)}
              >
                {CIVIL_DOMAIN_LABELS[domain as CivilDomain]}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {loaded && user ? (
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Following
          </h2>
          {!followingLoaded ? (
            <p className="mt-2 text-sm text-neutral-500">Loading…</p>
          ) : following.length === 0 ? (
            <p className="mt-2 text-sm leading-snug text-neutral-500">
              Follow authors from articles to see them here.
            </p>
          ) : (
            <ul className="scrollbar-subtle mt-2 max-h-[min(40vh,16rem)] space-y-0.5 overflow-y-auto pr-1">
              {following.map((author) => (
                <li key={author.id}>
                  <Link
                    href={`/u/${author.slug}`}
                    onClick={onNavigate}
                    className={cn(
                      sidebarLinkClass(pathname === `/u/${author.slug}`),
                      "truncate",
                    )}
                    title={author.displayName}
                  >
                    {author.displayName}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </nav>
  );
}
