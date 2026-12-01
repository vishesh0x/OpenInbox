// Checks every theme, in light and dark: that it defines every token, and that text stays readable
// (4.5:1) on the surfaces it sits on. Reads the CSS directly, so a theme edit cannot quietly break
// either. Run by `npm test`.
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const baseCss = read('src/web/index.css');
const themesCss = read('src/web/designs.css');
const ids = [...read('src/web/lib/designs.ts').matchAll(/\bid: '([a-z]+)'/g)].map((m) => m[1]);

function parse(css) {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim(),
    tokens: Object.fromEntries([...m[2].matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)].map((t) => [t[1], t[2].trim()])),
  }));
}
const blocks = [...parse(baseCss), ...parse(themesCss)];
// A theme's set for a mode. The default theme keeps its corners in a shared rule, so merge that in.
const setFor = (id, mode) => {
  const colours = blocks.find((b) => b.selector.includes(`[data-preview='${mode}'][data-design='${id}']`) && b.tokens.bg)?.tokens;
  const shape = blocks.find((b) => b.selector.includes(`[data-preview][data-design='${id}']`))?.tokens ?? {};
  return colours && { ...shape, ...colours };
};

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const TOKENS = ['bg', 'surface', 'surface-2', 'surface-3', 'border', 'border-strong', 'text', 'text-muted', 'text-faint', 'primary', 'primary-hover', 'primary-soft', 'primary-fg', 'primary-text', 'danger', 'danger-soft', 'danger-fg', 'success', 'success-soft', 'success-fg', 'warning', 'warning-soft', 'ring', 'scrim', 'reading', 'shadow', 'shadow-lg', 'radius-sm', 'radius-md', 'radius-lg', 'radius-xl', 'radius-2xl', 'radius-btn', 'radius-input'];
const PAIRS = [
  ['text', 'bg'], ['text', 'surface'], ['text', 'surface-2'], ['text', 'primary-soft'],
  ['text-muted', 'bg'], ['text-muted', 'surface'], ['text-muted', 'surface-2'],
  ['text-faint', 'bg'], ['text-faint', 'surface'], ['text-faint', 'surface-2'],
  ['primary-fg', 'primary'], ['primary-text', 'primary-soft'], ['primary-text', 'surface'],
  ['danger', 'danger-soft'], ['success', 'success-soft'], ['warning', 'warning-soft'],
  ['danger-fg', 'danger'], ['success-fg', 'success'],
];

const problems = [];
if (ids.length < 2) problems.push('could not read the theme list from src/web/lib/designs.ts');
for (const id of ids) {
  for (const mode of ['light', 'dark']) {
    const t = setFor(id, mode);
    const name = `${id} (${mode})`;
    if (!t) { problems.push(`${name}: no set found`); continue; }
    for (const token of TOKENS) if (!t[token]) problems.push(`${name}: missing --${token}`);
    for (const [fg, bg] of PAIRS) {
      if (!/^#[0-9a-f]{6}$/i.test(t[fg] ?? '') || !/^#[0-9a-f]{6}$/i.test(t[bg] ?? '')) continue;
      const c = contrast(t[fg], t[bg]);
      if (c < 4.5) problems.push(`${name}: ${fg} on ${bg} is ${c.toFixed(2)}:1 (needs 4.5)`);
    }
    if (contrast(t['text-muted'], t.surface) <= contrast(t['text-faint'], t.surface)) problems.push(`${name}: muted text is not stronger than faint text`);
  }
}
if (problems.length) {
  console.error(`Theme check failed:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Theme check passed: ${ids.length} themes x light and dark (${ids.join(', ')}).`);
