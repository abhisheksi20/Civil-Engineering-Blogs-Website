"use client";

import { Suspense } from "react";
import { SidebarNav } from "@/components/sidebar-nav";

function SidebarNavFallback() {
  return (
    <div className="space-y-4" aria-hidden>
      <div className="h-4 w-16 animate-pulse rounded bg-hover" />
      <div className="h-24 animate-pulse rounded-md bg-hover" />
    </div>
  );
}

export function AppSidebar() {
  return (
    <aside
      className="scrollbar-subtle sticky top-24 hidden max-h-[calc(100dvh-6rem)] w-56 shrink-0 self-start overflow-y-auto overscroll-y-contain lg:block"
      aria-label="Site navigation"
    >
      <Suspense fallback={<SidebarNavFallback />}>
        <SidebarNav />
      </Suspense>
    </aside>
  );
}
