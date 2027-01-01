import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  DATABASE_URL: z.string().default("file:./dev.db"),

  // JWT Auth
  JWT_SECRET: z.string().min(16).default("dev-only-change-this-jwt-secret-key"),
  JWT_EXPIRES_IN: z.string().default("7d"),

  // Cloudflare D1 REST API
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_API_TOKEN: z.string().optional(),
  D1_DATABASE_ID: z.string().optional(),

  // Cloudflare R2 S3-compatible API
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_BUCKET_NAME: z.string().default("nx-site-media"),
  R2_PUBLIC_URL: z.string().optional(),
});

export const env = envSchema.parse(process.env);
