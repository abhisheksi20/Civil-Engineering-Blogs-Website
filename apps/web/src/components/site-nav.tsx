"use client";

import { Bookmark, LogIn, LogOut, MessageSquare, PenLine, User, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const iconNav = "size-4 shrink-0 opacity-80";

const mobilePanelLink = cn(
  "flex w-full items-center gap-2 rounded-xl px-2.5 py-2.5 text-sm",
  "text-ink-soft transition-colors hover:bg-primary hover:text-primary-foreground",
);

const mobilePanelPrimary = cn(
  mobilePanelLink,
  "bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground",
);

type SiteNavMobilePanelProps = {
  onNavigate?: () => void;
};

export function SiteNavMobilePanel({ onNavigate }: SiteNavMobilePanelProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const loaded = useAuthStore((s) => s.loaded);

  async function logout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    onNavigate?.();
    router.push("/");
  }

  if (!loaded) return null;

  return (
    <nav className="flex flex-col gap-1" aria-label="Account and actions">
      <Link href="/write" prefetch={false} onClick={onNavigate} className={mobilePanelPrimary}>
        <PenLine className={iconNav} aria-hidden />
        Write
      </Link>
      {user ? (
        <>
          <Link href="/bookmarks" prefetch={false} onClick={onNavigate} className={mobilePanelLink}>
            <Bookmark className={iconNav} aria-hidden />
            Saved
          </Link>
          <Link href="/feedback" prefetch={false} onClick={onNavigate} className={mobilePanelLink}>
            <MessageSquare className={iconNav} aria-hidden />
            Tell us
          </Link>
          <Link href={`/u/${user.slug}`} onClick={onNavigate} className={mobilePanelLink}>
            <User className={iconNav} aria-hidden />
            {user.displayName}
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className={cn(mobilePanelLink, "cursor-pointer border-0 bg-transparent text-left")}
          >
            <LogOut className={iconNav} aria-hidden />
            Sign out
          </button>
        </>
      ) : (
        <>
          <Link href="/feedback" prefetch={false} onClick={onNavigate} className={mobilePanelLink}>
            <MessageSquare className={iconNav} aria-hidden />
            Tell us
          </Link>
          <Link href="/login" onClick={onNavigate} className={mobilePanelLink}>
            <LogIn className={iconNav} aria-hidden />
            Sign in
          </Link>
          <Link href="/register" onClick={onNavigate} className={mobilePanelLink}>
            <UserPlus className={iconNav} aria-hidden />
            Join
          </Link>
        </>
      )}
    </nav>
  );
}

export function SiteNav() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const loaded = useAuthStore((s) => s.loaded);

  async function logout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
  }

  const linkClass = cn(
    "inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-ink",
  );
  const primaryClass = cn(
    "inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-primary-foreground shadow-sm",
    "transition-colors hover:bg-primary-hover hover:text-primary-foreground",
  );

  return (
    <nav
      className="hidden min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-2 text-sm lg:flex lg:gap-x-4"
      aria-label="Account and actions"
    >
      <Link href="/write" prefetch={false} className={primaryClass}>
        <PenLine className={iconNav} aria-hidden />
        Write
      </Link>
      {loaded && user ? (
        <>
          <Link href="/bookmarks" prefetch={false} className={linkClass}>
            <Bookmark className={iconNav} aria-hidden />
            Saved
          </Link>
          <Link href="/feedback" prefetch={false} className={linkClass}>
            <MessageSquare className={iconNav} aria-hidden />
            Tell us
          </Link>
          <Link href={`/u/${user.slug}`} className={cn(linkClass, "max-w-[10rem] xl:max-w-none")}>
            <User className={iconNav} aria-hidden />
            <span className="truncate">{user.displayName}</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className={cn(linkClass, "cursor-pointer border-0 bg-transparent p-0")}
          >
            <LogOut className={iconNav} aria-hidden />
            Sign out
          </button>
        </>
      ) : loaded ? (
        <>
          <Link href="/feedback" prefetch={false} className={linkClass}>
            <MessageSquare className={iconNav} aria-hidden />
            Tell us
          </Link>
          <Link href="/login" className={linkClass}>
            <LogIn className={iconNav} aria-hidden />
            Sign in
          </Link>
          <Link href="/register" className={linkClass}>
            <UserPlus className={iconNav} aria-hidden />
            Join
          </Link>
        </>
      ) : null}
    </nav>
  );
}
