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
  JWT_ISSUER: z.string().min(1).default("careerconnect-node-api"),
  JWT_AUDIENCE: z.string().min(1).default("careerconnect-clients"),
  JAVA_SERVICE_URL: z.string().url().default("http://localhost:8081"),
  AI_SERVICE_URL: z.string().url().default("http://localhost:8000"),
  AI_UPLOAD_MAX_BYTES: z.coerce
    .number()
    .int()
    .min(1024)
    .max(50 * 1024 * 1024)
    .default(10 * 1024 * 1024),
  JWT_ACCESS_TTL: z
    .string()
    .regex(/^\d+[smhd]$/)
    .default("15m"),
  JWT_REFRESH_TTL: z
    .string()
    .regex(/^\d+[smhd]$/)
    .default("7d"),
  JWT_PRIVATE_KEY_PATH: z.string().min(1).default("./secrets/jwt-private.pem"),
  JWT_PUBLIC_KEY_PATH: z.string().min(1).default("./secrets/jwt-public.pem"),
  DEV_RETURN_EMAIL_TOKENS: z.enum(["true", "false"]).default("true"),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(10),
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60000),
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(100),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60000),
  SMTP_ENABLED: z.enum(["true", "false"]).default("false"),
  SMTP_HOST: z.string().min(1).default("localhost"),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(1025),
  SMTP_FROM: z.string().min(1).default("no-reply@careerconnect.local"),
  PUSH_ENABLED: z.enum(["true", "false"]).default("false"),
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

export function parseDuration(value: string): number {
  const amount = Number(value.slice(0, -1));
  const unit = value.slice(-1);
  const secondsPerUnit = { s: 1, m: 60, h: 3600, d: 86400 }[unit] ?? 1;
  return amount * secondsPerUnit;
}
