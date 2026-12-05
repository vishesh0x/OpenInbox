// Re-encrypts stored secrets (provider configs and webhook secrets, 2FA secrets, the Cloudflare
// token, R2 keys and the key check). Two uses:
//   - key rotation: every value is rewritten with the current ENCRYPTION_KEY (all = true);
//   - format upgrade: only values in an older format are rewritten (the daily maintenance job),
//     so existing deployments move to the current post-quantum-ready format without anyone acting.
import type { Env } from '../env';
import { all, run } from '../db/db';
import { loadSettings, saveSettings, type AppSettings } from '../db/settings';
import { decrypt, encrypt, isOutdatedCiphertext } from '../lib/crypto';

export async function reencryptSecrets(env: Env, opts: { all: boolean }): Promise<number> {
  const db = env.DB;
  const due = (v: string | null | undefined): v is string => !!v && (opts.all || isOutdatedCiphertext(v));
  const again = async (v: string) => encrypt(env, await decrypt(env, v));
  let count = 0;

  const providers = await all<{ id: number; config: string; webhook_secret: string | null }>(db, 'SELECT id, config, webhook_secret FROM providers');
  for (const p of providers) {
    if (!due(p.config) && !due(p.webhook_secret)) continue;
    await run(
      db,
      'UPDATE providers SET config = ?, webhook_secret = ? WHERE id = ?',
      due(p.config) ? await again(p.config) : p.config,
      due(p.webhook_secret) ? await again(p.webhook_secret) : p.webhook_secret,
      p.id,
    );
    count++;
  }

  const users = await all<{ id: number; totp_secret: string }>(db, 'SELECT id, totp_secret FROM users WHERE totp_secret IS NOT NULL');
  for (const u of users) {
    if (!due(u.totp_secret)) continue;
    await run(db, 'UPDATE users SET totp_secret = ? WHERE id = ?', await again(u.totp_secret), u.id);
    count++;
  }

  const s = await loadSettings(db, true);
  const patch: Partial<AppSettings> = {};
  if (due(s.cfTokenEnc)) patch.cfTokenEnc = await again(s.cfTokenEnc);
  if (due(s.r2Enc)) patch.r2Enc = await again(s.r2Enc);
  // The key check proves which ENCRYPTION_KEY is current, so a rotation always rewrites it.
  if (opts.all || due(s.keyCheck)) patch.keyCheck = await encrypt(env, 'openinbox');
  if (Object.keys(patch).length) {
    await saveSettings(db, patch);
    count += Object.keys(patch).length - (patch.keyCheck ? 1 : 0);
  }
  return count;
}
