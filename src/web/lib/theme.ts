import { useEffect, useState } from 'react';
import { storageGet, storageSet } from './utils';
import { isDesignId, type DesignId } from './designs';

export type Theme = 'light' | 'dark' | 'system';

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

// Earlier versions picked a design for each mode separately, under other names. Keep what someone
// chose: the one for the mode they were using, mapped to its current name.
const LEGACY: Record<string, DesignId> = { autosend: 'stone', boords: 'paper', switchlit: 'ink', datalands: 'neon', framer: 'noir', soundcloud: 'stage' };

function readDesign(): DesignId {
  const stored = storageGet<string>('oi.design', '');
  if (isDesignId(stored)) return stored;
  const theme = storageGet<Theme>('oi.theme', 'system');
  const dark = theme === 'dark' || (theme === 'system' && media().matches);
  const legacy = storageGet<string>(dark ? 'oi.design.dark' : 'oi.design.light', '');
  return LEGACY[legacy] ?? 'stone';
}

// The browser's address-bar colour follows the page background of the theme that is showing.
function refreshThemeColor(): void {
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
}

export function applyTheme(theme: Theme): void {
  const dark = theme === 'dark' || (theme === 'system' && media().matches);
  document.documentElement.classList.toggle('dark', dark);
  refreshThemeColor();
}

function applyDesign(id: DesignId): void {
  document.documentElement.dataset.design = id;
  refreshThemeColor();
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, setTheme] = useState<Theme>(() => storageGet<Theme>('oi.theme', 'system'));
  useEffect(() => {
    applyTheme(theme);
    storageSet('oi.theme', theme);
    if (theme !== 'system') return;
    const m = media();
    const onChange = () => applyTheme('system');
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, [theme]);
  return [theme, setTheme];
}

// Which theme (Stone, Paper, Ink, ...) is in use. Light or dark is the setting above.
export function useDesign(): [DesignId, (id: DesignId) => void] {
  const [design, setDesign] = useState<DesignId>(readDesign);
  useEffect(() => {
    applyDesign(design);
    storageSet('oi.design', design);
  }, [design]);
  return [design, setDesign];
}

// Whether the dark theme is showing right now; follows theme changes and the system setting.
export function useIsDark(): boolean {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const el = document.documentElement;
    const observer = new MutationObserver(() => setDark(el.classList.contains('dark')));
    observer.observe(el, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

// Applied before React renders, to avoid a flash of the wrong theme.
export function initTheme(): void {
  document.documentElement.dataset.design = readDesign();
  applyTheme(storageGet<Theme>('oi.theme', 'system'));
}
