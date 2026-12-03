import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Explicitly load server/.env regardless of current working directory
dotenv.config({ path: path.resolve(__dirname, '../../../server/.env') });

const envSchema = z.object({
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  port: z.coerce.number().int().positive().max(65535).default(4000),
  mongodbUri: z.string().min(1, 'MONGODB_URI is required'),
  jwtSecret: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  jwtExpiresIn: z.string().default('7d'),
  // One origin, or several separated by commas (for example the Vercel domain and a custom domain).
  clientOrigin: z
    .string()
    .default('http://localhost:5173')
    .refine(
      (value) =>
        value
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
          .every((item) => z.string().url().safeParse(item).success),
      'CLIENT_ORIGIN must be a valid URL (or a comma-separated list of URLs)',
    ),
  // Set to true only when the frontend and the API are on different sites (no Vercel /api rewrite).
  // Cookies then use SameSite=None; Secure. Safari may still block them as third-party cookies.
  crossSiteCookies: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  rateLimitWindowMs: z.coerce.number().int().positive().default(900000), // 15 mins
  rateLimitMax: z.coerce.number().int().positive().default(100),
  authRateLimitMax: z.coerce.number().int().positive().default(5),
  rateLimitByEmail: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  // Number of reverse proxies in front of the app (used in production for the real client IP).
  trustProxyHops: z.coerce.number().int().min(0).max(5).default(1),
});

export type Env = z.infer<typeof envSchema>;

/** Parses CLIENT_ORIGIN into a list of normalized origins (no trailing slash). */
export function parseOrigins(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  // If in test mode and MONGODB_URI/JWT_SECRET are not set, provide test fallbacks
  const rawData = {
    nodeEnv: source.NODE_ENV ?? 'development',
    port: source.PORT,
    mongodbUri:
      source.MONGODB_URI ??
      (source.NODE_ENV === 'test' ? 'mongodb://localhost:27017/test' : undefined),
    jwtSecret:
      source.JWT_SECRET ??
      (source.NODE_ENV === 'test'
        ? 'test_secret_must_be_at_least_32_characters_long_for_unit_tests'
        : undefined),
    jwtExpiresIn: source.JWT_EXPIRES_IN,
    clientOrigin: source.CLIENT_ORIGIN,
    crossSiteCookies: source.CROSS_SITE_COOKIES,
    rateLimitWindowMs: source.RATE_LIMIT_WINDOW_MS,
    rateLimitMax: source.RATE_LIMIT_MAX,
    authRateLimitMax: source.AUTH_RATE_LIMIT_MAX,
    rateLimitByEmail: source.RATE_LIMIT_BY_EMAIL,
    trustProxyHops: source.TRUST_PROXY_HOPS,
  };

  const parsed = envSchema.safeParse(rawData);

  if (!parsed.success) {
    const errorDetails = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    console.error(
      `\n❌ Configuration Error: Invalid server environment variables:\n${errorDetails}\n`,
    );
    throw new Error('Invalid environment configuration');
  }

  return parsed.data;
}

export const env = loadEnv();
