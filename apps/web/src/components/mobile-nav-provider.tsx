"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from "react";
import { Suspense } from "react";
import { SidebarNav } from "@/components/sidebar-nav";
import { SiteNavMobilePanel } from "@/components/site-nav";
import { cn } from "@/lib/utils";

type MobileNavContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
};

const MobileNavContext = createContext<MobileNavContextValue | null>(null);

export function useMobileNav() {
  const ctx = useContext(MobileNavContext);
  if (!ctx) {
    throw new Error("useMobileNav must be used within MobileNavProvider");
  }
  return ctx;
}

export function MobileNavProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const close = useCallback(() => setOpen(false), []);

  return (
    <MobileNavContext.Provider value={{ open, setOpen, toggle }}>
      {children}
      <div className="lg:hidden">
        <div
          className={cn(
            "fixed inset-0 z-50 bg-neutral-900/40 transition-opacity",
            open ? "opacity-100" : "pointer-events-none opacity-0",
          )}
          aria-hidden={!open}
          onClick={close}
        />
        <aside
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-[min(100vw-3rem,20rem)] flex-col",
            "border-r border-neutral-200 bg-white shadow-xl transition-transform duration-200",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
            <p id={titleId} className="text-sm font-semibold text-neutral-900">
              Browse
            </p>
            <button
              type="button"
              onClick={close}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-md",
                "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
              )}
              aria-label="Close menu"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="scrollbar-subtle flex-1 overflow-y-auto px-4 py-4">
            <Suspense fallback={<p className="text-sm text-neutral-500">Loading…</p>}>
              <SidebarNav onNavigate={close} />
            </Suspense>
            <div className="mt-8 border-t border-neutral-200 pt-6">
              <SiteNavMobilePanel onNavigate={close} />
            </div>
          </div>
        </aside>
      </div>
    </MobileNavContext.Provider>
  );
}

export function MobileNavMenuButton() {
  const { toggle, open } = useMobileNav();

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-md lg:hidden",
        "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900",
      )}
      aria-expanded={open}
      aria-controls="mobile-nav-drawer"
      aria-label={open ? "Close menu" : "Open menu"}
    >
      <Menu className="size-5" aria-hidden />
    </button>
  );
}
