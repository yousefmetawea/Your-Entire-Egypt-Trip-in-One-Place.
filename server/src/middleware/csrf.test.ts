import { describe, expect, it } from 'vitest';
import type { Request, Response } from 'express';
import { csrfProtection } from './csrf.js';
import { parseOrigins } from '../config/env.js';

function run(headers: Record<string, string>) {
  let result: unknown = 'pending';
  const req = { method: 'POST', headers } as unknown as Request;
  csrfProtection(req, {} as Response, (error?: unknown) => {
    result = error ?? 'ok';
  });
  return result;
}

describe('csrfProtection', () => {
  it('allows the whitelisted origin', () => {
    expect(run({ origin: 'http://localhost:5173', 'content-type': 'application/json' })).toBe('ok');
  });

  it('allows a cross-site request from a whitelisted origin', () => {
    expect(
      run({
        origin: 'http://localhost:5173',
        'sec-fetch-site': 'cross-site',
        'content-type': 'application/json',
      }),
    ).toBe('ok');
  });

  it('blocks an unknown origin', () => {
    expect(run({ origin: 'https://evil.example', 'content-type': 'application/json' })).not.toBe(
      'ok',
    );
  });

  it('blocks a cross-site request without an origin', () => {
    expect(run({ 'sec-fetch-site': 'cross-site', 'content-type': 'application/json' })).not.toBe(
      'ok',
    );
  });
});

describe('parseOrigins', () => {
  it('splits a list and removes trailing slashes', () => {
    expect(parseOrigins('https://a.app/, https://b.app')).toEqual([
      'https://a.app',
      'https://b.app',
    ]);
  });
});
