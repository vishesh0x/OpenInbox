# Cryptography and post-quantum readiness

This is the cryptographic inventory for VR Mail (OpenInbox): every primitive the code uses, where,
and how it stands against the post-quantum transition in
[NIST IR 8547](https://csrc.nist.gov/pubs/ir/8547/final) (final, October 2026) and the NSA's
CNSA 2.0 suite.

## The short version

- A quantum computer threatens **public-key** cryptography (RSA, elliptic curves: ECDSA, ECDH,
  Ed25519, X25519). NIST IR 8547 deprecates those after 2030 and disallows them after 2035.
  Their replacements are ML-KEM (FIPS 203) for key establishment and ML-DSA (FIPS 204) or
  SLH-DSA (FIPS 205) for signatures.
- **Symmetric** cryptography and hashes (AES, SHA-2, SHA-3, HMAC) stay approved. Grover's algorithm
  at most halves their effective strength, so 256-bit keys keep a 128-bit post-quantum margin.
- **The app's own code uses no public-key cryptography.** Everything it encrypts, hashes or
  authenticates uses AES-256, SHA-2 or HMAC. `scripts/check-crypto.mjs` (run by `npm test`) fails
  the build if RSA, ECDSA, ECDH, Ed25519 or X25519 appear in `src/`, or SHA-1 outside TOTP.
- **Key establishment happens in TLS, which Cloudflare terminates.** Cloudflare negotiates hybrid
  post-quantum key agreement (X25519MLKEM768) with browsers that offer it, and uses it for the
  Worker's outbound `fetch()` calls when the far end supports it. HSTS keeps browsers on TLS for
  both the web app and the API.

## Inventory

| Use | Primitive | Where | Post-quantum status |
| --- | --- | --- | --- |
| Stored credentials (provider keys, Cloudflare token, R2 keys, 2FA secrets) | AES-256-GCM, 96-bit random IV, 128-bit tag. Key from HKDF-SHA-512 over `ENCRYPTION_KEY`, with associated data naming the format (format `v2`) | `src/worker/lib/crypto.ts` | Quantum-resistant (CNSA 2.0 parameters) |
| Older stored credentials | AES-256-GCM, key from HKDF-SHA-256 (format `v1`) | same | Quantum-resistant. Read for compatibility, rewritten as `v2` by the daily maintenance job |
| Recovery key (`ENCRYPTION_KEY`) generated at setup | 256 random bits | `src/worker/services/setup.ts` | Quantum-resistant |
| Passwords | PBKDF2-HMAC-SHA-256, 100,000 iterations, 128-bit salt | `src/worker/lib/password.ts` | Quantum-resistant (see below) |
| Session cookies | 256-bit random token; D1 stores its SHA-256 | `src/worker/auth/session.ts` | Quantum-resistant |
| CSRF tokens | 144-bit random, double-submit cookie | same | Not a long-term secret; fine |
| Provider webhook URL tokens (Brevo, Mailjet) | 256-bit random | `src/worker/services/providers.ts` | Quantum-resistant |
| Resend webhook signatures | HMAC-SHA-256 (Svix), set by Resend | `src/worker/services/webhooks.ts` | Quantum-resistant |
| Cloudflare R2 (S3 API) requests | AWS SigV4, HMAC-SHA-256 | `aws4fetch` | Quantum-resistant |
| Two-factor codes | TOTP, HMAC-SHA-1, RFC 6238 | `src/worker/lib/totp.ts` | HMAC-SHA-1 is not broken by quantum computers; SHA-1 is kept only because authenticator apps require it |
| Browser ↔ Cloudflare | TLS 1.3, hybrid X25519MLKEM768 when the browser supports it | Cloudflare edge | Post-quantum key agreement |
| Worker → provider APIs, Cloudflare API, GitHub | TLS via `fetch()`, hybrid X25519MLKEM768 when the server supports it | Cloudflare | Depends on the provider |
| Worker → SMTP relay | TLS (465) or STARTTLS (587) over Workers TCP sockets | `src/worker/providers/smtp.ts` | Depends on the relay and the Workers runtime |
| Incoming and outgoing mail authentication | SPF, DKIM, DMARC; DKIM keys are RSA or Ed25519, held by Cloudflare Email Routing or your sending provider | outside this app | Quantum-vulnerable, but no post-quantum DKIM standard exists yet. The app checks records; it holds no DKIM keys |

## Why passwords stay on PBKDF2-SHA-256

Guessing a password is a search over the password space, and Grover's algorithm gives at most a
square-root speed-up that is impractical against salted, iterated hashes; NIST does not ask for
password hashes to change for the post-quantum transition. Moving to PBKDF2-SHA-512 was measured at
roughly three times the CPU per sign-in, which risks the Workers free plan's CPU limit. Each stored
hash names its scheme and iteration count, so a stronger scheme can be added without a migration.

## Why there is no ML-KEM or ML-DSA in the app itself

Both replace public-key operations, and the app performs none: the server is the only party that
encrypts and decrypts its stored secrets, which is exactly where a symmetric key is the right tool.
Wrapping AES keys in ML-KEM under a key that the same Worker holds would add size and code without
adding security. If a feature ever needs public-key crypto (for example, signed exports or
end-to-end encrypted mail), use ML-KEM-1024 / ML-DSA-87, ideally in hybrid with a classical
algorithm, and update `scripts/check-crypto.mjs` and this page.

## Crypto agility

- Encrypted values carry a version prefix (`v1.`, `v2.`). `decrypt()` reads every known version;
  `encrypt()` always writes the current one; `reencryptSecrets()` upgrades old values daily, and
  **Admin → Settings → Re-encrypt** rewrites all of them during a key rotation.
- Password hashes carry their scheme and iteration count.
