import { describe, expect, it } from "vitest";
import {
  createArticleSchema,
  createCommentSchema,
  loginSchema,
  registerSchema,
  articleListQuerySchema,
} from "./schemas.js";

describe("registerSchema", () => {
  it("accepts valid registration", () => {
    const result = registerSchema.safeParse({
      email: "user@example.com",
      password: "password1",
      displayName: "Test User",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short password", () => {
    const result = registerSchema.safeParse({
      email: "user@example.com",
      password: "short",
      displayName: "Test User",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts email and password", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "x",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "password1",
    });
    expect(result.success).toBe(false);
  });
});

describe("createArticleSchema", () => {
  const validContent = { type: "doc" as const, content: [{ type: "paragraph" }] };

  it("requires at least one domain", () => {
    const result = createArticleSchema.safeParse({
      title: "My Article Title",
      content: validContent,
      domains: [],
    });
    expect(result.success).toBe(false);
  });

  it("accepts draft with domain", () => {
    const result = createArticleSchema.safeParse({
      title: "My Article Title",
      content: validContent,
      domains: ["structural"],
      status: "draft",
    });
    expect(result.success).toBe(true);
  });
});

describe("createCommentSchema", () => {
  it("accepts body only for top-level comment", () => {
    const result = createCommentSchema.safeParse({ body: "Hello" });
    expect(result.success).toBe(true);
  });

  it("accepts optional parentId", () => {
    const result = createCommentSchema.safeParse({
      body: "Reply",
      parentId: "clhq3q000000008lb9v0x9q2",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid parentId", () => {
    const result = createCommentSchema.safeParse({
      body: "Reply",
      parentId: "not-a-cuid",
    });
    expect(result.success).toBe(false);
  });
});

describe("articleListQuerySchema", () => {
  it("defaults page and limit", () => {
    const result = articleListQuerySchema.parse({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
  });

  it("coerces status filter", () => {
    const result = articleListQuerySchema.parse({ status: "draft" });
    expect(result.status).toBe("draft");
  });
});
