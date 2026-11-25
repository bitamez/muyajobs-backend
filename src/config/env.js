
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(5000),

  DATABASE_URL: z.string().min(1),

  DIRECT_URL: z.string().min(1),

  SESSION_SECRET: z.string().min(32),

  FRONTEND_URL: z.string().url(),

  BACKEND_URL: z.string().url(),

  COOKIE_NAME: z.string().default("muya"),

  COOKIE_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),

  COOKIE_SAME_SITE: z
    .enum(["strict", "lax", "none"])
    .default("lax"),

  SUPABASE_URL: z.string().url(),

  SUPABASE_ANON_KEY: z.string().min(1),

  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),

  SESSION_IDLE_TIMEOUT: z.coerce.number()
    .positive()
    .default(30 * 60 * 1000),

  SESSION_ABSOLUTE_TIMEOUT: z.coerce.number()
    .positive()
    .default(24 * 60 * 60 * 1000),

  LOGIN_MAX_ATTEMPTS: z.coerce.number().positive().default(5),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().positive()
    .default(15 * 60 * 1000),

  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().positive()
    .default(100),

  MAX_FILE_SIZE_MB: z.coerce.number().positive().default(5),

  APP_NAME: z.string().default("Muya Jobs"),

  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  EMAIL_FROM: z.string().optional()
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment configuration:");
  console.error(result.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = result.data;

export const isProduction = env.NODE_ENV === "production";
