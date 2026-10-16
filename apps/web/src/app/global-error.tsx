"use client";

import { AlertBanner } from "@/components/ui/alert-banner";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body className="bg-bg px-4 py-16 text-ink antialiased">
        <div className="mx-auto max-w-lg">
          <AlertBanner
            title="Application error"
            message={error.message || "Something went wrong. Please refresh the page."}
            variant="error"
          />
          <button
            type="button"
            onClick={reset}
            className="mt-6 rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
