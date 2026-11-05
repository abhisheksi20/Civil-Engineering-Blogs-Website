"use client";

import { AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

type AlertBannerProps = {
  title?: string;
  message: string;
  variant?: "error" | "warning" | "info";
  onDismiss?: () => void;
  className?: string;
};

const variantStyles = {
  error: "border-danger-border bg-danger-bg text-danger-text",
  warning: "border-warning-border bg-warning-bg text-warning-text",
  info: "border-line bg-hover text-ink",
};

export function AlertBanner({
  title,
  message,
  variant = "error",
  onDismiss,
  className,
}: AlertBannerProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-xl border px-4 py-3 text-sm",
        variantStyles[variant],
        className,
      )}
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0 opacity-80" aria-hidden />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-medium">{title}</p> : null}
        <p className={cn(title && "mt-0.5", "leading-relaxed")}>{message}</p>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className={cn(
            "shrink-0 rounded-xl p-1 opacity-70 transition-opacity",
            "hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
          )}
          aria-label="Dismiss"
        >
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
