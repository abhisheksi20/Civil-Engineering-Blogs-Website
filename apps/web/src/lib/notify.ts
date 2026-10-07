import { toast } from "sonner";
import { ApiError } from "@/lib/api";

export function notifySuccess(message: string) {
  toast.success(message);
}

export function notifyError(message: string) {
  toast.error(message);
}

export function notifyInfo(message: string) {
  toast.message(message);
}

/** Map API / unknown errors to a toast (non-blocking actions). */
export function notifyFromError(err: unknown, fallback = "Something went wrong") {
  if (err instanceof ApiError) {
    toast.error(err.message);
    return;
  }
  if (err instanceof Error && err.message) {
    toast.error(err.message);
    return;
  }
  toast.error(fallback);
}
