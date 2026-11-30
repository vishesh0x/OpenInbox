import { useEffect, useState } from 'react';
import { storageGet, storageSet } from './utils';
import { DARK_DESIGNS, LIGHT_DESIGNS, isDesignId, type Design, type DesignId } from './designs';

export type Theme = 'light' | 'dark' | 'system';

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

function readDesign(key: string, list: Design[]): DesignId {
  const stored = storageGet<string>(key, 'autosend');
  return isDesignId(stored, list) ? stored : 'autosend';
}

// Puts the design of each mode on <html>; designs.css picks the one that matches the current mode.
function applyDesigns(light: DesignId, dark: DesignId): void {
  const el = document.documentElement;
  el.dataset.light = light;
  el.dataset.dark = dark;
}

// The browser's address-bar colour follows the design that is showing.
function refreshThemeColor(): void {
  const el = document.documentElement;
  const dark = el.classList.contains('dark');
  const list = dark ? DARK_DESIGNS : LIGHT_DESIGNS;
  const design = list.find((d) => d.id === (dark ? el.dataset.dark : el.dataset.light)) ?? list[0];
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', design.themeColor);
}

export function applyTheme(theme: Theme): void {
  const dark = theme === 'dark' || (theme === 'system' && media().matches);
  document.documentElement.classList.toggle('dark', dark);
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

// The design picked for each mode.
export function useDesigns(): { light: DesignId; dark: DesignId; setLight: (id: DesignId) => void; setDark: (id: DesignId) => void } {
  const [light, setLight] = useState<DesignId>(() => readDesign('oi.design.light', LIGHT_DESIGNS));
  const [dark, setDark] = useState<DesignId>(() => readDesign('oi.design.dark', DARK_DESIGNS));
  useEffect(() => {
    applyDesigns(light, dark);
    storageSet('oi.design.light', light);
    storageSet('oi.design.dark', dark);
    refreshThemeColor();
  }, [light, dark]);
  return { light, dark, setLight, setDark };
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
  applyDesigns(readDesign('oi.design.light', LIGHT_DESIGNS), readDesign('oi.design.dark', DARK_DESIGNS));
  applyTheme(storageGet<Theme>('oi.theme', 'system'));
}
