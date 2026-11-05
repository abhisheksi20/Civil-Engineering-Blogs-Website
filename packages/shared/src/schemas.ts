import { z, type RefinementCtx } from "zod";
import {
  AUTH_DISPLAY_NAME_MAX_LENGTH,
  AUTH_DISPLAY_NAME_MIN_LENGTH,
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
  AUTH_USERNAME_MAX_LENGTH,
  AUTH_USERNAME_MIN_LENGTH,
  AUTH_USERNAME_STORED_MAX_LENGTH,
} from "./auth-limits.js";
import { COMMENT_BODY_MAX_LENGTH } from "./comments.js";
import { FEEDBACK_MESSAGE_MAX_LENGTH, FEEDBACK_PAGE_VALUES } from "./feedback.js";
import { isAllowedSocialUrl, SOCIAL_URL_MAX_LENGTH, type SocialLinkKey } from "./social.js";
import {
  articleStatusSchema,
  civilDomainSchema,
  contentTypeSchema,
} from "./enums.js";

const authEmailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .max(AUTH_EMAIL_MAX_LENGTH, `Email must be at most ${AUTH_EMAIL_MAX_LENGTH} characters`)
  .email("Enter a valid email address");

const authPasswordLoginSchema = z
  .string()
  .min(1, "Password is required")
  .max(
    AUTH_PASSWORD_MAX_LENGTH,
    `Password must be at most ${AUTH_PASSWORD_MAX_LENGTH} characters`,
  );

const authPasswordRegisterSchema = z
  .string()
  .min(
    AUTH_PASSWORD_MIN_LENGTH,
    `Password must be at least ${AUTH_PASSWORD_MIN_LENGTH} characters`,
  )
  .max(
    AUTH_PASSWORD_MAX_LENGTH,
    `Password must be at most ${AUTH_PASSWORD_MAX_LENGTH} characters`,
  );

export const tipTapDocSchema = z
  .object({
    type: z.literal("doc"),
    content: z.array(z.record(z.unknown())).optional(),
  })
  .passthrough();

export type TipTapDoc = z.infer<typeof tipTapDocSchema>;

export const mediaAssetSchema = z.object({
  publicId: z.string().min(1),
  url: z.string().url(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

export type MediaAsset = z.infer<typeof mediaAssetSchema>;

const authDisplayNameSchema = z
  .string()
  .trim()
  .min(
    AUTH_DISPLAY_NAME_MIN_LENGTH,
    `Display name must be at least ${AUTH_DISPLAY_NAME_MIN_LENGTH} characters`,
  )
  .max(
    AUTH_DISPLAY_NAME_MAX_LENGTH,
    `Display name must be at most ${AUTH_DISPLAY_NAME_MAX_LENGTH} characters`,
  );

const RESERVED_USERNAMES = new Set(["admin", "support", "civblogs"]);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(
    AUTH_USERNAME_MIN_LENGTH,
    `User name must be at least ${AUTH_USERNAME_MIN_LENGTH} characters.`,
  )
  .max(
    AUTH_USERNAME_MAX_LENGTH,
    `User name must be at most ${AUTH_USERNAME_MAX_LENGTH} characters.`,
  )
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use letters, numbers, and single hyphens.")
  .refine((value) => !RESERVED_USERNAMES.has(value), "Choose a different user name.");

export const registerSchema = z.object({
  username: usernameSchema,
  password: authPasswordRegisterSchema,
  displayName: authDisplayNameSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const emailVerificationRequestSchema = z.object({
  email: authEmailSchema,
});

export type EmailVerificationRequestInput = z.infer<typeof emailVerificationRequestSchema>;

export const emailVerificationPreviewQuerySchema = z.object({
  email: authEmailSchema,
});

/** User name only. An email address is not a sign-in. */
export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your user name.")
    .max(
      AUTH_USERNAME_STORED_MAX_LENGTH,
      `User name must be at most ${AUTH_USERNAME_STORED_MAX_LENGTH} characters.`,
    )
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use letters, numbers, and single hyphens."),
  password: authPasswordLoginSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;

function optionalSocialUrl(key: SocialLinkKey) {
  return z
    .string()
    .trim()
    .max(SOCIAL_URL_MAX_LENGTH, "That address is too long.")
    .refine(
      (value) => value === "" || isAllowedSocialUrl(key, value),
      "Use the full https address from that site.",
    );
}

export const socialLinksSchema = z.object({
  linkedin: optionalSocialUrl("linkedin").optional(),
  facebook: optionalSocialUrl("facebook").optional(),
  x: optionalSocialUrl("x").optional(),
  instagram: optionalSocialUrl("instagram").optional(),
  youtube: optionalSocialUrl("youtube").optional(),
});

export const updateProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(80).optional(),
  bio: z.string().trim().max(500).optional(),
  headline: z.string().trim().max(120).optional(),
  avatar: mediaAssetSchema.nullable().optional(),
  social: socialLinksSchema.optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const SERIES_TITLE_MAX_LENGTH = 120;
export const SERIES_PART_MIN = 1;
export const SERIES_PART_MAX = 99;

const articleWriteSchema = z.object({
  title: z.string().trim().min(3).max(200),
  subtitle: z.string().trim().max(300).optional(),
  content: tipTapDocSchema,
  domains: z.array(civilDomainSchema).min(1).max(5),
  tags: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  contentType: contentTypeSchema.default("article"),
  coverImage: mediaAssetSchema.optional(),
  status: z.enum(["draft", "published"]).default("draft"),
  seriesTitle: z.string().trim().max(SERIES_TITLE_MAX_LENGTH).optional(),
  seriesPart: z.number().int().min(SERIES_PART_MIN).max(SERIES_PART_MAX).optional(),
});

function refineSeries(
  value: { seriesTitle?: string; seriesPart?: number },
  ctx: RefinementCtx,
) {
  const title = value.seriesTitle?.trim() ?? "";
  if (title && value.seriesPart == null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Add a part number for this series.",
      path: ["seriesPart"],
    });
  }
  if (!title && value.seriesPart != null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Add a series title for this part.",
      path: ["seriesTitle"],
    });
  }
}

export const createArticleSchema = articleWriteSchema.superRefine(refineSeries);

export type CreateArticleInput = z.infer<typeof createArticleSchema>;

export const updateArticleSchema = articleWriteSchema
  .partial()
  .extend({
    status: z.enum(["draft", "published"]).optional(),
  })
  .superRefine(refineSeries);

export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;

export const deleteAccountSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Type your login name.")
    .max(
      AUTH_USERNAME_STORED_MAX_LENGTH,
      `Login name must be at most ${AUTH_USERNAME_STORED_MAX_LENGTH} characters.`,
    ),
});

export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;

export const FOLLOW_LIST_PAGE_SIZE = 8;
export const FOLLOW_LIST_MAX_LIMIT = 50;

export const followListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(FOLLOW_LIST_MAX_LIMIT).default(FOLLOW_LIST_PAGE_SIZE),
});

export type FollowListQuery = z.infer<typeof followListQuerySchema>;

export const articleFeedSortSchema = z.enum(["latest", "trending", "all", "following"]);

export type ArticleFeedSort = z.infer<typeof articleFeedSortSchema>;

export const articleListQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  domain: civilDomainSchema.optional(),
  tag: z.string().trim().max(40).optional(),
  contentType: contentTypeSchema.optional(),
  authorId: z.string().optional(),
  status: articleStatusSchema.optional(),
  sort: articleFeedSortSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type ArticleListQuery = z.infer<typeof articleListQuerySchema>;

export const createCommentSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Write a comment before posting.")
    .max(
      COMMENT_BODY_MAX_LENGTH,
      `A comment can be at most ${COMMENT_BODY_MAX_LENGTH} characters.`,
    ),
  parentId: z.string().cuid().optional(),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;

export const createReportSchema = z.object({
  targetType: z.enum(["article", "comment"]),
  targetId: z.string().min(1),
  reason: z.string().trim().min(3).max(500),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;

export const createProductUpdateSchema = z.object({
  title: z.string().trim().min(3).max(120),
  summary: z.string().trim().min(10).max(500),
  body: z.string().trim().max(2000).optional(),
  releasedAt: z.coerce.date().optional(),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export type CreateProductUpdateInput = z.infer<typeof createProductUpdateSchema>;

export const updateProductUpdateSchema = createProductUpdateSchema.partial();

export type UpdateProductUpdateInput = z.infer<typeof updateProductUpdateSchema>;

export const paginationMetaSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  totalPages: z.number().int(),
});

export type PaginationMeta = z.infer<typeof paginationMetaSchema>;

export const readingHistoryQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  cursor: z.string().trim().min(1).optional(),
});

export type ReadingHistoryQuery = z.infer<typeof readingHistoryQuerySchema>;

export const readingProgressSchema = z.object({
  progress: z.number().min(0).max(1),
});

export type ReadingProgressInput = z.infer<typeof readingProgressSchema>;

export const feedbackKindSchema = z.enum(["bug", "suggestion"]);

export const createFeedbackSchema = z.object({
  kind: feedbackKindSchema,
  message: z
    .string()
    .trim()
    .min(1, "Write your feedback before sending.")
    .max(
      FEEDBACK_MESSAGE_MAX_LENGTH,
      `Feedback can be at most ${FEEDBACK_MESSAGE_MAX_LENGTH} characters.`,
    ),
  page: z.enum(FEEDBACK_PAGE_VALUES, {
    errorMap: () => ({ message: "Choose where this happened." }),
  }),
});

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
