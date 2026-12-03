import crypto from 'crypto';
import { argon2id, argon2Verify } from 'hash-wasm';

/**
 * Argon2id hashing in WebAssembly (no native module, so it runs on serverless hosts).
 * Parameters match the previous `argon2` package defaults (m=65536, t=3, p=4, 32-byte hash) and the
 * output is the standard `$argon2id$...` string, so hashes already stored keep working both ways.
 */
export async function hashPassword(password: string): Promise<string> {
  return argon2id({
    password,
    salt: crypto.randomBytes(16),
    parallelism: 4,
    iterations: 3,
    memorySize: 65536,
    hashLength: 32,
    outputType: 'encoded',
  });
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2Verify({ password, hash });
  } catch {
    return false;
  }
}
