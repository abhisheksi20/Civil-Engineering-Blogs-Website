import { AppSidebar } from "@/components/app-sidebar";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn("mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8")}>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <AppSidebar />
        <div className="min-w-0 flex-1 lg:max-w-3xl">{children}</div>
      </div>
    </div>
  );
}
