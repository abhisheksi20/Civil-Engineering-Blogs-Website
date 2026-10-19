import type { Metadata } from "next";
import { FeedbackForm } from "./feedback-form";

export const metadata: Metadata = {
  title: "Tell us — CivBlogs",
  description: "Tell CivBlogs about a problem or an idea.",
};

export default function FeedbackPage() {
  return <FeedbackForm />;
}
