"use client";

import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <div className="mx-auto max-w-lg py-12">
      <AlertBanner
        title="We couldn’t load this page"
        message={
          error.message ||
          "An unexpected error occurred. Try again or return to the home feed."
        }
        variant="error"
      />
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="button" onClick={reset}>
          Try again
        </Button>
        <Button type="button" variant="outline" onClick={() => window.location.assign("/")}>
          Go home
        </Button>
      </div>
    </div>
  );
}
