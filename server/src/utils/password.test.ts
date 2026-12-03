import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password.js';

// Produced by the native "argon2" package (default settings) before the switch to WebAssembly.
const NATIVE_HASH =
  '$argon2id$v=19$m=65536,t=3,p=4$Ea1vKQA+UrObjmTWnxCAdw$SjMFDdz5zIh6dR9sjEMSoL2IEnaiCN4yUollVK5EuWs';

describe('password hashing', () => {
  it('verifies a hash created by the previous native argon2 package', async () => {
    expect(await verifyPassword(NATIVE_HASH, 'CairoAlex2026!')).toBe(true);
    expect(await verifyPassword(NATIVE_HASH, 'wrong-password')).toBe(false);
  });

  it('creates standard argon2id hashes that verify', async () => {
    const hash = await hashPassword('another-Password-1');
    expect(hash).toMatch(/^\$argon2id\$v=19\$m=65536,t=3,p=4\$/);
    expect(await verifyPassword(hash, 'another-Password-1')).toBe(true);
    expect(await verifyPassword(hash, 'nope')).toBe(false);
  });

  it('returns false for a malformed hash', async () => {
    expect(await verifyPassword('not-a-hash', 'x')).toBe(false);
  });
});
