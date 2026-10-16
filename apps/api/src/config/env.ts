import { z } from "zod";
import "dotenv/config";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(4000),
    HOST: z.string().default("0.0.0.0"),
    DATABASE_URL: z.string().min(1).optional(),
    POSTGRES_URI: z.string().min(1).optional(),
    DATABASE_POOL_MAX: z.coerce.number().int().positive().max(100).default(5),
    MONGODB_URI: z.string().optional(),
    SESSION_TTL_DAYS: z.coerce.number().int().positive().default(14),
    /** One or more browser origins (comma-separated). LAN IP ok in dev via CORS helper. */
    WEB_ORIGIN: z.string().min(1),
    API_ORIGIN: z.string().url(),
    CLOUDINARY_CLOUD_NAME: z.string().optional().default(""),
    CLOUDINARY_API_KEY: z.string().optional().default(""),
    CLOUDINARY_API_SECRET: z.string().optional().default(""),
    CLOUDINARY_FOLDER: z.string().default("civblogs"),
    /** Brevo REST API key (`xkeysib-…`). Named SMTP_KEY to match the local env file. */
    SMTP_KEY: z.string().optional().default(""),
    /** Verified Brevo sender. Bare email, or `Name <email@domain>`. */
    MAIL_FROM: z.string().optional().default(""),
    /** HMAC secret for email verification codes. Required in production. */
    EMAIL_OTP_SECRET: z.string().min(16).optional(),
    /** `log` skips Brevo and keeps the code only in the dev preview. */
    EMAIL_DELIVERY: z.enum(["brevo", "log"]).optional(),
  })
  .transform((data) => {
    const databaseUrl = data.DATABASE_URL ?? data.POSTGRES_URI;
    if (!databaseUrl) {
      throw new Error("DATABASE_URL or POSTGRES_URI is required");
    }
    const emailOtpSecret =
      data.EMAIL_OTP_SECRET ??
      (data.NODE_ENV === "production" ? undefined : "dev-only-email-otp-secret");
    if (!emailOtpSecret) {
      throw new Error("EMAIL_OTP_SECRET is required in production (min 16 characters)");
    }
    return { ...data, databaseUrl, emailOtpSecret };
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const data = parsed.data;
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = data.databaseUrl;
}

export const env = data;
export type Env = typeof env;
