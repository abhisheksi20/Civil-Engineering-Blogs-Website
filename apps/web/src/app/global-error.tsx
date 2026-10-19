"use client";

import { useEffect } from "react";
import { AlertBanner } from "@/components/ui/alert-banner";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-bg px-4 py-16 text-ink antialiased">
        <div className="mx-auto max-w-lg">
          <AlertBanner
            title="Something went wrong"
            message="Please refresh the page and try again."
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
