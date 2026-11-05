import { describe, expect, it } from "vitest";
import {
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_USERNAME_MAX_LENGTH,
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
  it("accepts a login name and stores it in lowercase", () => {
    const result = registerSchema.safeParse({
      username: "Raj-Sharma",
      password: "password1",
      displayName: "Raj Sharma",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.username).toBe("raj-sharma");
  });

  it("rejects a short password", () => {
    const result = registerSchema.safeParse({
      username: "raj-sharma",
      password: "short",
      displayName: "Raj Sharma",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a login name past the length limit", () => {
    const result = registerSchema.safeParse({
      username: "a".repeat(AUTH_USERNAME_MAX_LENGTH + 1),
      password: "password1",
      displayName: "Raj Sharma",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password past the length limit", () => {
    const result = registerSchema.safeParse({
      username: "raj-sharma",
      password: "x".repeat(AUTH_PASSWORD_MAX_LENGTH + 1),
      displayName: "Raj Sharma",
    });
    expect(result.success).toBe(false);
  });

  it("rejects spaces, a double hyphen, and reserved names", () => {
    expect(registerSchema.safeParse({ username: "raj sharma", password: "password1", displayName: "Raj" }).success).toBe(false);
    expect(registerSchema.safeParse({ username: "raj--sharma", password: "password1", displayName: "Raj" }).success).toBe(false);
    expect(registerSchema.safeParse({ username: "admin", password: "password1", displayName: "Raj" }).success).toBe(false);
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
  it("accepts a user name and rejects an email address", () => {
    const byName = loginSchema.safeParse({ username: "Raj", password: "x" });
    const byEmail = loginSchema.safeParse({ username: "User@Example.com", password: "x" });
    expect(byName.success).toBe(true);
    expect(byEmail.success).toBe(false);
    if (byName.success) expect(byName.data.username).toBe("raj");
  });

  it("rejects an empty login name", () => {
    const result = loginSchema.safeParse({
      username: "   ",
      password: "password1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a password past the length limit", () => {
    const result = loginSchema.safeParse({
      username: "raj",
      password: "p".repeat(AUTH_PASSWORD_MAX_LENGTH + 1),
    });
    expect(result.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({
      username: "raj",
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
  it("accepts a login name and stores it in lowercase", () => {
    const result = deleteAccountSchema.safeParse({ username: "Raj-Sharma" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.username).toBe("raj-sharma");
  });

  it("rejects an empty login name", () => {
    const result = deleteAccountSchema.safeParse({ username: "   " });
    expect(result.success).toBe(false);
  });

  it("rejects a login name past the stored length limit", () => {
    const result = deleteAccountSchema.safeParse({
      username: "a".repeat(49),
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
