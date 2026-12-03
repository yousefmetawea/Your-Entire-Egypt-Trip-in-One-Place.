import type { CookieOptions } from 'express';
import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'discover_cairo_token';

export function getAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    // SameSite=None requires Secure, so it is only used with CROSS_SITE_COOKIES=true.
    secure: env.nodeEnv === 'production' || env.crossSiteCookies,
    sameSite: env.crossSiteCookies ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    path: '/',
  };
}
