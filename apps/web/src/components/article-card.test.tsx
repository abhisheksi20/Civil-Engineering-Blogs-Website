import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArticleCard } from "./article-card";

describe("ArticleCard", () => {
  const base = {
    id: "1",
    title: "Test Title",
    slug: "test-title",
    domains: ["structural"],
    contentType: "article",
  };

  it("shows draft badge when status is draft", () => {
    render(<ArticleCard article={{ ...base, status: "draft" }} />);
    expect(screen.getByText("Draft")).toBeTruthy();
  });

  it("shows continue writing when editHref is set", () => {
    render(
      <ArticleCard
        article={{ ...base, status: "draft" }}
        editHref="/write/edit/test-title"
      />,
    );
    expect(screen.getByRole("link", { name: "Continue writing" })).toHaveAttribute(
      "href",
      "/write/edit/test-title",
    );
    expect(screen.getByRole("link", { name: "Preview" })).toHaveAttribute(
      "href",
      "/articles/test-title",
    );
  });
});
