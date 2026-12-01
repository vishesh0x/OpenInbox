// Renders the brand assets in assets/ from the VR mark (src/web/public/favicon.svg):
// the logo PNGs, the app-icon sizes and the social preview. Run with a Chromium that Playwright
// can launch (`npx playwright install chromium`), or set CHROME_PATH to a Chrome binary.
// Product screenshots in assets/screens come from the e2e suite (see test/e2e/screenshots.spec.ts).
import { readFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const root = new URL('../', import.meta.url);
const path = (p) => new URL(p, root).pathname.replace(/^\/([A-Z]:)/, '$1');
const d = readFileSync(path('src/web/public/favicon.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const font = readFileSync(path('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')).toString('base64');
const ORANGE = '#f08a1c';
const css = `@font-face{font-family:G;src:url(data:font/woff2;base64,${font});font-weight:100 900}*{box-sizing:border-box;margin:0}body{font-family:G,system-ui,sans-serif;-webkit-font-smoothing:antialiased}`;
// The mark's tight bounding box inside the 256 x 256 artboard.
const mark = (fill, h = '100%') => `<svg viewBox="18.5 32 219 192" height="${h}" style="display:block"><path fill="${fill}" d="${d}"/></svg>`;

mkdirSync(path('assets/logos'), { recursive: true });
for (const f of readdirSync(path('assets/logos'))) if (f.startsWith('openinbox-')) rmSync(path(`assets/logos/${f}`));

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {});
async function render(file, w, h, body, { transparent = false, scale = 1, dir = 'assets/logos' } = {}) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await page.setContent(`<html><head><style>${css}</style></head><body style="width:${w}px;height:${h}px">${body}</body></html>`);
  await page.evaluate('document.fonts.ready');
  await page.screenshot({ path: path(`${dir}/${file}`), omitBackground: transparent });
  await page.close();
  console.log(file);
}

// Marks, transparent, tight.
for (const [name, fill] of [['orange', ORANGE], ['black', '#111111'], ['white', '#ffffff']]) {
  await render(`vr-mark-${name}.png`, 1140, 1000, `<div style="width:1140px;height:1000px;display:grid;place-items:center"><div style="height:960px">${mark(fill)}</div></div>`, { transparent: true });
}
// App icons: the mark on a square with a maskable safe zone.
for (const [tone, bg] of [['', '#fafaf9'], ['dark-', '#0b0b0c']]) {
  for (const s of [16, 32, 48, 180, 192, 512, 1024]) {
    const m = Math.round(s * (s <= 48 ? 0.7 : 0.56));
    await render(`vr-icon-${tone}${s}.png`, s, s, `<div style="width:${s}px;height:${s}px;background:${bg};display:grid;place-items:center"><div style="height:${m}px">${mark(ORANGE)}</div></div>`);
  }
}
// Lockups: the mark beside the name, on transparent.
for (const [tone, ink] of [['light', '#111111'], ['dark', '#fafaf9']]) {
  await render(`vr-lockup-${tone}.png`, 1200, 352, `<div style="width:1200px;height:352px;display:flex;align-items:center;justify-content:center;gap:56px"><div style="height:200px">${mark(ORANGE)}</div><span style="font-size:220px;font-weight:600;letter-spacing:-0.04em;color:${ink};line-height:1">VR Mail</span></div>`, { transparent: true });
}
// Social preview (1280 x 640): a headline beside the dark inbox.
const shot = readFileSync(path('assets/screens/mail-dark.png')).toString('base64');
const features = ['Unlimited users & aliases', 'Any number of domains', 'Shared team inboxes', 'Scheduled send', 'Auto-reply', 'Light and dark themes'];
await render(
  'vr-social-preview-1280x640.png',
  1280,
  640,
  `<div style="position:relative;width:1280px;height:640px;background:#0b0b0c;color:#fafaf9;overflow:hidden">
    <div style="position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:16px"><div style="height:40px">${mark(ORANGE)}</div><span style="font-size:30px;font-weight:600;letter-spacing:-0.02em">VR Mail</span></div>
    <div style="position:absolute;left:72px;top:176px;width:560px;font-size:68px;line-height:1.02;font-weight:650;letter-spacing:-0.04em">Business email.<br><span style="color:${ORANGE}">Forever free.</span></div>
    <div style="position:absolute;left:72px;top:344px;width:540px;font-size:23px;line-height:1.4;color:#a8a29e">Mailboxes on your own domains, hosted in your free Cloudflare account. No per-user fees.</div>
    <div style="position:absolute;left:72px;top:470px;width:580px;display:grid;grid-template-columns:1.15fr 1fr;gap:12px 16px;font-size:18px;white-space:nowrap;font-weight:500;color:#e7e5e4">${features.map((f) => `<span><span style="color:${ORANGE}">&#10003;</span>&nbsp; ${f}</span>`).join('')}</div>
    <img src="data:image/png;base64,${shot}" style="position:absolute;left:660px;top:92px;width:1060px;border-radius:14px;border:1px solid #2a2a2c;box-shadow:0 24px 60px rgba(0,0,0,.5)">
  </div>`,
  { dir: 'assets' },
);
await browser.close();
