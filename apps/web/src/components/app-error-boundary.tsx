"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertBanner } from "@/components/ui/alert-banner";
import { Button } from "@/components/ui/button";

type AppErrorBoundaryProps = {
  children: ReactNode;
  fallbackTitle?: string;
};

type AppErrorBoundaryState = {
  error: Error | null;
};

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[AppErrorBoundary]", error, info.componentStack);
  }

  private reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto max-w-lg py-16">
          <AlertBanner
            title={this.props.fallbackTitle ?? "Something went wrong"}
            message={
              this.state.error.message ||
              "An unexpected error occurred. You can try again or refresh the page."
            }
            variant="error"
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Button type="button" onClick={this.reset}>
              Try again
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => window.location.assign("/")}
            >
              Go home
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
