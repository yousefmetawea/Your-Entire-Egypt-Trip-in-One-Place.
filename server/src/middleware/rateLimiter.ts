import type { Request } from 'express';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiError } from '../errors/ApiError.js';

export const globalRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(ApiError.rateLimited());
  },
  skip: () => env.nodeEnv === 'test',
});

/**
 * Behind a rewrite from another Vercel project every request reaches the API from the same proxy
 * IP, so an IP key would put all visitors in one bucket. With RATE_LIMIT_BY_EMAIL=true the
 * sign-in limiter counts attempts per email address instead.
 */
function authKey(req: Request): string {
  if (env.rateLimitByEmail) {
    const email = (req.body as { email?: unknown } | undefined)?.email;
    if (typeof email === 'string' && email.trim()) {
      return `email:${email.trim().toLowerCase()}`;
    }
  }
  return ipKeyGenerator(req.ip ?? '');
}

export const authRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.authRateLimitMax,
  keyGenerator: authKey,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(ApiError.rateLimited('Too many authentication attempts. Please try again later.'));
  },
  skip: () => env.nodeEnv === 'test',
});

// Public booking endpoints (guest requests and tracking) get a tighter limit.
export const bookingRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(ApiError.rateLimited('Too many booking requests. Please try again later.'));
  },
  skip: () => env.nodeEnv === 'test',
});
