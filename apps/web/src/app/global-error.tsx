"use client";

import { AlertBanner } from "@/components/ui/alert-banner";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body className="bg-white px-4 py-16 text-neutral-900 antialiased">
        <div className="mx-auto max-w-lg">
          <AlertBanner
            title="Application error"
            message={error.message || "Something went wrong. Please refresh the page."}
            variant="error"
          />
          <button
            type="button"
            onClick={reset}
            className="mt-6 rounded-full bg-neutral-900 px-5 py-2 text-sm text-white hover:bg-neutral-800"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
