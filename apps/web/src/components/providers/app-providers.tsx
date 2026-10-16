"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { AppErrorBoundary } from "@/components/app-error-boundary";
import { readTheme, type ColorTheme } from "@/components/theme-toggle";
import { motionEase } from "@/lib/motion-presets";

type AppProvidersProps = {
  children: React.ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  const [theme, setTheme] = useState<ColorTheme>("light");

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    sync();
    window.addEventListener("civblogs-theme", sync);
    return () => window.removeEventListener("civblogs-theme", sync);
  }, []);

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.22, ease: motionEase }}
    >
      <LazyMotion features={domAnimation} strict>
        <AppErrorBoundary>
          {children}
          <Toaster
            position="bottom-center"
            expand={false}
            closeButton
            theme={theme}
            toastOptions={{
              duration: 4500,
              classNames: {
                toast:
                  "group toast !rounded-xl !border !font-[inherit] !shadow-md",
                title: "!text-sm !font-medium !text-ink",
                description: "!text-sm !text-ink-muted",
                success: "!bg-surface !text-ink !border-line",
                error: "!bg-danger-bg !text-danger-text !border-danger-border",
                info: "!bg-hover !text-ink !border-line",
                warning: "!bg-warning-bg !text-warning-text !border-warning-border",
                closeButton:
                  "!border-line !bg-surface !text-ink-muted hover:!bg-hover hover:!text-ink",
              },
            }}
          />
        </AppErrorBoundary>
      </LazyMotion>
    </MotionConfig>
  );
}
