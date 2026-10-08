import { Suspense } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { cn } from "@/lib/utils";

function SidebarFallback() {
  return (
    <aside className="hidden w-56 shrink-0 lg:block" aria-hidden>
      <div className="h-48 animate-pulse rounded-md bg-neutral-100" />
    </aside>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn("mx-auto max-w-6xl px-4 py-8")}>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <Suspense fallback={<SidebarFallback />}>
          <AppSidebar />
        </Suspense>
        <div className="min-w-0 flex-1 lg:max-w-3xl">{children}</div>
      </div>
    </div>
  );
}
