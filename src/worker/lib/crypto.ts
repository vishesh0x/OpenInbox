// WebCrypto helpers: AES-256-GCM for stored credentials (keyed by ENCRYPTION_KEY), hashing, tokens.
// Only quantum-resistant primitives are used here: AES-256, SHA-2 and HMAC (no RSA or ECC).
import type { Env } from '../env';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function toBase64Url(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(input: string): Uint8Array {
  const text = input.replace(/=+$/, '');
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function randomBytes(n: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(n));
}

export function randomToken(bytes = 32): string {
  return toBase64Url(randomBytes(bytes));
}

export function hex(bytes: ArrayBuffer | Uint8Array): string {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(data: string | Uint8Array): Promise<string> {
  const bytes = typeof data === 'string' ? encoder.encode(data) : data;
  return hex(await crypto.subtle.digest('SHA-256', bytes));
}

// Constant-time comparison. Hashing first makes the lengths equal, so length leaks nothing.
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

// Stored credentials are encrypted with AES-256-GCM under a key derived from ENCRYPTION_KEY.
// AES-256 and SHA-2 stay approved after the post-quantum transition (NIST IR 8547): Grover's
// algorithm at best halves their effective strength, which leaves AES-256 at the 128-bit
// post-quantum level that CNSA 2.0 asks for. See docs/CRYPTOGRAPHY.md.
//
// Formats, both "<version>.<iv>.<ciphertext>" in base64url:
//   v1  HKDF-SHA-256 key, no associated data (written by older versions; still read).
//   v2  HKDF-SHA-512 key (CNSA 2.0 hash family) with its own salt and label, and associated data
//       naming the format and cipher, so a value can't be replayed as another format.
// New values are always v2. upgradeStoredSecrets() rewrites v1 values in the background.

interface Suite {
  hash: 'SHA-256' | 'SHA-512';
  salt: string;
  info: string;
  aad?: Uint8Array;
}

const SUITES = {
  v1: { hash: 'SHA-256', salt: 'openinbox', info: 'openinbox credentials v1' },
  v2: {
    hash: 'SHA-512',
    salt: 'openinbox/credentials/v2',
    info: 'openinbox credentials v2 aes-256-gcm',
    aad: encoder.encode('openinbox:v2:aes-256-gcm'),
  },
} satisfies Record<string, Suite>;

type SuiteId = keyof typeof SUITES;
export const CURRENT_FORMAT: SuiteId = 'v2';

const keyCache = new Map<string, Promise<CryptoKey>>();

// HKDF turns any ENCRYPTION_KEY string into a 256-bit AES-GCM key for one format.
function aesKey(secret: string, id: SuiteId): Promise<CryptoKey> {
  const cacheKey = `${id}\u0000${secret}`;
  let key = keyCache.get(cacheKey);
  if (!key) {
    const suite: Suite = SUITES[id];
    key = (async () => {
      const base = await crypto.subtle.importKey('raw', encoder.encode(secret), 'HKDF', false, ['deriveKey']);
      return crypto.subtle.deriveKey(
        { name: 'HKDF', hash: suite.hash, salt: encoder.encode(suite.salt), info: encoder.encode(suite.info) },
        base,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt'],
      );
    })();
    keyCache.set(cacheKey, key);
  }
  return key;
}

export class EncryptionKeyError extends Error {}

function currentSecret(env: Env): string {
  if (!env.ENCRYPTION_KEY) throw new EncryptionKeyError('ENCRYPTION_KEY is not set.');
  return env.ENCRYPTION_KEY;
}

function gcmParams(id: SuiteId, iv: Uint8Array): SubtleCryptoEncryptAlgorithm {
  const suite: Suite = SUITES[id];
  return suite.aad ? { name: 'AES-GCM', iv, additionalData: suite.aad, tagLength: 128 } : { name: 'AES-GCM', iv, tagLength: 128 };
}

export async function encrypt(env: Env, plaintext: string): Promise<string> {
  const iv = randomBytes(12);
  const ct = await crypto.subtle.encrypt(gcmParams(CURRENT_FORMAT, iv), await aesKey(currentSecret(env), CURRENT_FORMAT), encoder.encode(plaintext));
  return `${CURRENT_FORMAT}.${toBase64Url(iv)}.${toBase64Url(new Uint8Array(ct))}`;
}

function parsePayload(payload: string): { id: SuiteId; iv: Uint8Array; ct: Uint8Array } {
  const parts = payload.split('.');
  const [version, ivText, ctText] = parts;
  if (parts.length !== 3 || !(version in SUITES) || !ivText || !ctText) throw new EncryptionKeyError('Unknown encrypted value format.');
  return { id: version as SuiteId, iv: fromBase64Url(ivText), ct: fromBase64Url(ctText) };
}

// True when a stored value was written in an older format and should be encrypted again.
export function isOutdatedCiphertext(payload: string): boolean {
  return !payload.startsWith(`${CURRENT_FORMAT}.`);
}

// Tries ENCRYPTION_KEY, then ENCRYPTION_KEY_PREVIOUS (set during a key rotation).
export async function decrypt(env: Env, payload: string): Promise<string> {
  const { id, iv, ct } = parsePayload(payload);
  const secrets = [currentSecret(env), env.ENCRYPTION_KEY_PREVIOUS].filter((s): s is string => !!s);
  for (const secret of secrets) {
    try {
      const pt = await crypto.subtle.decrypt(gcmParams(id, iv), await aesKey(secret, id), ct);
      return decoder.decode(pt);
    } catch {
      // try the next key
    }
  }
  throw new EncryptionKeyError('Stored credentials cannot be decrypted. Was ENCRYPTION_KEY changed?');
}

// Test hook: writes a value in an older format, to exercise reading and upgrading it.
export async function encryptLegacyForTest(env: Env, plaintext: string, id: SuiteId = 'v1'): Promise<string> {
  const iv = randomBytes(12);
  const ct = await crypto.subtle.encrypt(gcmParams(id, iv), await aesKey(currentSecret(env), id), encoder.encode(plaintext));
  return `${id}.${toBase64Url(iv)}.${toBase64Url(new Uint8Array(ct))}`;
}

export async function encryptJson(env: Env, value: unknown): Promise<string> {
  return encrypt(env, JSON.stringify(value));
}

export async function decryptJson<T>(env: Env, payload: string): Promise<T> {
  return JSON.parse(await decrypt(env, payload)) as T;
}

export async function hmacSha256(key: Uint8Array | string, data: string | Uint8Array): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey(
    'raw',
    typeof key === 'string' ? encoder.encode(key) : key,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, typeof data === 'string' ? encoder.encode(data) : data));
}
