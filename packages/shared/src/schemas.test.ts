import { describe, expect, it } from "vitest";
import {
  AUTH_EMAIL_CODE_LENGTH,
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_PASSWORD_MAX_LENGTH,
} from "./auth-limits.js";
import { FEEDBACK_MESSAGE_MAX_LENGTH } from "./feedback.js";
import {
  createArticleSchema,
  createCommentSchema,
  createFeedbackSchema,
  deleteAccountSchema,
  emailVerificationRequestSchema,
  loginSchema,
  registerSchema,
  articleListQuerySchema,
  followListQuerySchema,
  FOLLOW_LIST_MAX_LIMIT,
  updateProfileSchema,
} from "./schemas.js";

describe("registerSchema", () => {
  it("accepts valid registration", () => {
    const result = registerSchema.safeParse({
      email: "user@example.com",
      password: "password1",
      displayName: "Test User",
      code: "123456",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short password", () => {
    const result = registerSchema.safeParse({
      email: "user@example.com",
      password: "short",
      displayName: "Test User",
      code: "123456",
    });
    expect(result.success).toBe(false);
  });

  it("rejects email over max length", () => {
    const result = registerSchema.safeParse({
      email: `${"a".repeat(AUTH_EMAIL_MAX_LENGTH)}@b.co`,
      password: "password1",
      displayName: "Test User",
      code: "123456",
    });
    expect(result.success).toBe(false);
  });

  it("rejects password over max length", () => {
    const result = registerSchema.safeParse({
      email: "user@example.com",
      password: "x".repeat(AUTH_PASSWORD_MAX_LENGTH + 1),
      displayName: "Test User",
      code: "123456",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a code that is not 6 digits", () => {
    const result = registerSchema.safeParse({
      email: "user@example.com",
      password: "password1",
      displayName: "Test User",
      code: "12345",
    });
    expect(result.success).toBe(false);
    expect(AUTH_EMAIL_CODE_LENGTH).toBe(6);
  });
});

describe("emailVerificationRequestSchema", () => {
  it("rejects email over max length", () => {
    const result = emailVerificationRequestSchema.safeParse({
      email: `${"a".repeat(AUTH_EMAIL_MAX_LENGTH)}@b.co`,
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

  it("rejects password over max length", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "p".repeat(AUTH_PASSWORD_MAX_LENGTH + 1),
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty password", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "",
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

  it("accepts a series title with a part number", () => {
    const result = createArticleSchema.safeParse({
      title: "My Article Title",
      content: validContent,
      domains: ["structural"],
      seriesTitle: "Bridge design",
      seriesPart: 2,
    });
    expect(result.success).toBe(true);
  });

  it("rejects a series title without a part number", () => {
    const result = createArticleSchema.safeParse({
      title: "My Article Title",
      content: validContent,
      domains: ["structural"],
      seriesTitle: "Bridge design",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a part number without a series title", () => {
    const result = createArticleSchema.safeParse({
      title: "My Article Title",
      content: validContent,
      domains: ["structural"],
      seriesPart: 2,
    });
    expect(result.success).toBe(false);
  });
  it("rejects a series title past the length limit", () => {
    const result = createArticleSchema.safeParse({
      title: "My Article Title",
      content: validContent,
      domains: ["structural"],
      seriesTitle: "x".repeat(121),
      seriesPart: 1,
    });
    expect(result.success).toBe(false);
  });
});

describe("deleteAccountSchema", () => {
  it("accepts an email", () => {
    const result = deleteAccountSchema.safeParse({ email: "writer@example.com" });
    expect(result.success).toBe(true);
  });

  it("rejects an empty email", () => {
    const result = deleteAccountSchema.safeParse({ email: "   " });
    expect(result.success).toBe(false);
  });

  it("rejects an email past the length limit", () => {
    const result = deleteAccountSchema.safeParse({
      email: `${"a".repeat(250)}@example.com`,
    });
    expect(result.success).toBe(false);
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

describe("createFeedbackSchema", () => {
  it("accepts a suggestion", () => {
    const result = createFeedbackSchema.safeParse({
      kind: "suggestion",
      message: "Add a print view.",
      page: "reading",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an empty message", () => {
    const result = createFeedbackSchema.safeParse({
      kind: "bug",
      message: "   ",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a message past the length limit", () => {
    const result = createFeedbackSchema.safeParse({
      kind: "bug",
      message: "x".repeat(FEEDBACK_MESSAGE_MAX_LENGTH + 1),
    });
    expect(result.success).toBe(false);
  });

  it("rejects a page that is not in the list", () => {
    const result = createFeedbackSchema.safeParse({
      kind: "bug",
      message: "The search box failed.",
      page: "https://example.com",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a missing page", () => {
    const result = createFeedbackSchema.safeParse({
      kind: "bug",
      message: "The search box failed.",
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

  it("accepts a feed sort", () => {
    const result = articleListQuerySchema.parse({ sort: "trending" });
    expect(result.sort).toBe("trending");
  });

  it("accepts following as a feed sort", () => {
    const result = articleListQuerySchema.parse({ sort: "following" });
    expect(result.sort).toBe("following");
  });

  it("rejects an unknown feed sort", () => {
    const result = articleListQuerySchema.safeParse({ sort: "popular" });
    expect(result.success).toBe(false);
  });
});

describe("updateProfileSchema social links", () => {
  it("accepts a LinkedIn https address and an empty box", () => {
    const result = updateProfileSchema.safeParse({
      social: {
        linkedin: "https://www.linkedin.com/in/ada",
        facebook: "",
      },
    });
    expect(result.success).toBe(true);
  });

  it("rejects a Facebook field that points somewhere else", () => {
    const result = updateProfileSchema.safeParse({
      social: { facebook: "https://example.com/me" },
    });
    expect(result.success).toBe(false);
  });

  it("rejects an address that is not https", () => {
    const result = updateProfileSchema.safeParse({
      social: { x: "http://x.com/ada" },
    });
    expect(result.success).toBe(false);
  });

  it("rejects a sign-in hidden in the address", () => {
    const result = updateProfileSchema.safeParse({
      social: { linkedin: "https://user:secret@linkedin.com/in/ada" },
    });
    expect(result.success).toBe(false);
  });

  it("rejects an address over the length limit", () => {
    const result = updateProfileSchema.safeParse({
      social: { youtube: `https://youtube.com/${"a".repeat(300)}` },
    });
    expect(result.success).toBe(false);
  });
});

describe("followListQuerySchema", () => {
  it("defaults to the first page of eight", () => {
    const result = followListQuerySchema.parse({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(8);
  });

  it("rejects a page size over the limit", () => {
    const result = followListQuerySchema.safeParse({ limit: FOLLOW_LIST_MAX_LIMIT + 1 });
    expect(result.success).toBe(false);
  });

  it("rejects page zero", () => {
    const result = followListQuerySchema.safeParse({ page: 0 });
    expect(result.success).toBe(false);
  });
});
