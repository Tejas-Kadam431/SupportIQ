import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const optionalNonEmptyString = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().optional()
);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SUPPORTIQ_REGISTRATION_ORG_SLUG: optionalNonEmptyString,
  PORT: z.coerce.number().default(5000),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(1),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),

  GEMINI_API_KEY: optionalNonEmptyString,

  GEMINI_MODEL: z.preprocess(
    (value) => (value === "" || value === undefined ? "gemini-2.5-flash" : value),
    z.string()
  ),

  OPENAI_API_KEY: optionalNonEmptyString,

  EMBEDDING_PROVIDER: z.enum(["openai", "gemini"]).default("openai"),
  GEMINI_EMBEDDING_MODEL: z.string().regex(/^[a-zA-Z0-9._-]+$/).default("gemini-embedding-001"),
  SUPPORTIQ_EMBEDDED_WORKER: z.enum(["true", "false"]).default("false"),

  OPENAI_MODEL: z.preprocess(
    (value) => (value === "" || value === undefined ? "gpt-4o-mini" : value),
    z.string()
  ),

  OPENAI_EMBEDDING_MODEL: z.preprocess(
    (value) =>
      value === "" || value === undefined ? "text-embedding-3-small" : value,
    z.string()
  )
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid environment variables:",
    parsedEnv.error.flatten().fieldErrors
  );
  process.exit(1);
}

export const env = parsedEnv.data;