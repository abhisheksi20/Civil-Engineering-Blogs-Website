"use client";

import { Suspense } from "react";
import { SidebarNav } from "@/components/sidebar-nav";

function SidebarNavFallback() {
  return (
    <div className="space-y-4" aria-hidden>
      <div className="h-4 w-16 animate-pulse rounded bg-neutral-100" />
      <div className="h-24 animate-pulse rounded-md bg-neutral-100" />
    </div>
  );
}

export function AppSidebar() {
  return (
    <aside
      className="hidden w-56 shrink-0 lg:block"
      aria-label="Site navigation"
    >
      <Suspense fallback={<SidebarNavFallback />}>
        <div className="sticky top-24">
          <SidebarNav />
        </div>
      </Suspense>
    </aside>
  );
}
