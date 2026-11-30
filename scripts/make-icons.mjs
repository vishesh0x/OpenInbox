// Renders the app icon (src/web/public/favicon.svg) to the PNG sizes the web app manifest and iOS
// need, as the mark on a warm off-white square with room around it (maskable safe zone).
// Uses Playwright's Chromium (a dev dependency): `npx playwright install chromium` first.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const svg = readFileSync(new URL('../src/web/public/favicon.svg', import.meta.url), 'utf8');
const browser = await chromium.launch();
for (const [file, size, scale] of [
  ['icon-192.png', 192, 0.62],
  ['icon-512.png', 512, 0.62],
  ['apple-touch-icon.png', 180, 0.7],
]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<html><body style="margin:0;background:#fafaf9;display:grid;place-items:center;height:100vh">
    <div style="width:${Math.round(size * scale)}px;height:${Math.round(size * scale)}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body></html>`);
  await page.screenshot({ path: new URL(`../src/web/public/${file}`, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1') });
  await page.close();
  console.log(file);
}
await browser.close();
