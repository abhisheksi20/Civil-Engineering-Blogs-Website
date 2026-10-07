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
  })
  .transform((data) => {
    const databaseUrl = data.DATABASE_URL ?? data.POSTGRES_URI;
    if (!databaseUrl) {
      throw new Error("DATABASE_URL or POSTGRES_URI is required");
    }
    return { ...data, databaseUrl };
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
