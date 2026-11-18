import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NODE_API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  WEB_ORIGIN: z.string().url().default("http://localhost:5173"),
  DB_URL: z.string().url().optional(),
  DATABASE_URL: z.string().url().optional(),
  POSTGRES_HOST: z.string().min(1).default("localhost"),
  POSTGRES_PORT: z.coerce.number().int().min(1).max(65535).default(5433),
  POSTGRES_DB: z.string().min(1).default("careerconnect"),
  POSTGRES_USER: z.string().min(1).default("careerconnect"),
  POSTGRES_PASSWORD: z.string().min(1).default("careerconnect_dev"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  DEV_AUTH_ENABLED: z.enum(["true", "false"]).default("false"),
});

export type Env = z.infer<typeof envSchema> & { databaseUrl: string };

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.parse(source);
  const databaseUrl =
    parsed.DB_URL ??
    parsed.DATABASE_URL ??
    `postgresql://${encodeURIComponent(parsed.POSTGRES_USER)}:${encodeURIComponent(
      parsed.POSTGRES_PASSWORD,
    )}@${parsed.POSTGRES_HOST}:${parsed.POSTGRES_PORT}/${parsed.POSTGRES_DB}`;

  return { ...parsed, databaseUrl };
}
