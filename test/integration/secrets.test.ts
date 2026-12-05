import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { loadSettings, saveSettings } from '../../src/worker/db/settings';
import { decrypt, encryptLegacyForTest, isOutdatedCiphertext } from '../../src/worker/lib/crypto';
import { reencryptSecrets } from '../../src/worker/services/secrets';

describe('stored secret format upgrade', () => {
  it('rewrites v1 values as v2 once, keeping their contents', async () => {
    await saveSettings(env.DB, {
      cfTokenEnc: await encryptLegacyForTest(env, 'cf-token'),
      r2Enc: await encryptLegacyForTest(env, '{"bucket":"b"}'),
      keyCheck: await encryptLegacyForTest(env, 'openinbox'),
    });
    expect(await reencryptSecrets(env, { all: false })).toBe(2);
    const s = await loadSettings(env.DB, true);
    for (const v of [s.cfTokenEnc, s.r2Enc, s.keyCheck]) expect(isOutdatedCiphertext(v!)).toBe(false);
    expect(await decrypt(env, s.cfTokenEnc!)).toBe('cf-token');
    expect(await decrypt(env, s.r2Enc!)).toBe('{"bucket":"b"}');
    expect(await decrypt(env, s.keyCheck!)).toBe('openinbox');
    // Nothing left to upgrade, so the daily job writes nothing.
    expect(await reencryptSecrets(env, { all: false })).toBe(0);
    expect((await loadSettings(env.DB, true)).cfTokenEnc).toBe(s.cfTokenEnc);
  });
});
