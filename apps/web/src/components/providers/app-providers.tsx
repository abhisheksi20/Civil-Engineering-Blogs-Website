"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { Toaster } from "sonner";
import { AppErrorBoundary } from "@/components/app-error-boundary";
import { motionEase } from "@/lib/motion-presets";

type AppProvidersProps = {
  children: React.ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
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
            theme="light"
            toastOptions={{
              duration: 4500,
              classNames: {
                toast:
                  "group toast !rounded-xl !border !font-[inherit] !shadow-md",
                title: "!text-sm !font-medium !text-neutral-900",
                description: "!text-sm !text-neutral-600",
                success: "!bg-white !text-neutral-900 !border-neutral-200",
                error: "!bg-red-50 !text-red-900 !border-red-200",
                info: "!bg-neutral-50 !text-neutral-800 !border-neutral-200",
                warning: "!bg-amber-50 !text-amber-950 !border-amber-200",
                closeButton:
                  "!border-neutral-200 !bg-white !text-neutral-600 hover:!bg-neutral-50 hover:!text-neutral-900",
              },
            }}
          />
        </AppErrorBoundary>
      </LazyMotion>
    </MotionConfig>
  );
}
