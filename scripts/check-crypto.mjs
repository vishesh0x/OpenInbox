// Post-quantum guard: fails if app code starts using a quantum-vulnerable public-key algorithm
// (RSA, ECDSA, ECDH, Ed25519, X25519), which NIST IR 8547 deprecates after 2030, or SHA-1 outside
// TOTP (RFC 6238, which authenticator apps require). New public-key crypto belongs on ML-KEM
// (FIPS 203) or ML-DSA (FIPS 204); see docs/CRYPTOGRAPHY.md. Run by `npm test`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const VULNERABLE = /['"`](RSA-OAEP|RSASSA-PKCS1-v1_5|RSA-PSS|ECDSA|ECDH|Ed25519|X25519|Ed448|X448)['"`]/;
const NODE_PK = /\b(createSign|createVerify|generateKeyPair(Sync)?|publicEncrypt|privateDecrypt|createECDH|diffieHellman)\s*\(/;
const SHA1 = /['"`]SHA-1['"`]/;
const SHA1_ALLOWED = new Set(['src/worker/lib/totp.ts']);

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(ts|tsx|js|mjs)$/.test(name)) yield p;
  }
}

const problems = [];
for (const file of files(join(root, 'src'))) {
  const rel = relative(root, file);
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (VULNERABLE.test(line) || NODE_PK.test(line)) problems.push(`${rel}:${i + 1}: quantum-vulnerable public-key crypto: ${line.trim()}`);
      if (SHA1.test(line) && !SHA1_ALLOWED.has(rel)) problems.push(`${rel}:${i + 1}: SHA-1 outside TOTP: ${line.trim()}`);
    });
}

if (problems.length) {
  console.error(`Crypto policy check failed:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('Crypto policy check passed: no quantum-vulnerable public-key algorithms in src/.');
