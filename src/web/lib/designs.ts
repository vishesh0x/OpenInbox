// The designs people can pick. Each mode (light, dark) has its own design, so someone can run, say,
// Boords in light mode and Framer in dark mode. The tokens themselves live in designs.css (and
// index.css for AutoSend, the default); this file only lists them for the picker and the browser's
// theme-color. The `preview` values draw the small sample in the picker.
export type DesignId = 'autosend' | 'boords' | 'switchlit' | 'datalands' | 'framer' | 'soundcloud';

export interface Design {
  id: DesignId;
  name: string;
  blurb: string;
  // Colour of the browser's address bar on mobile.
  themeColor: string;
  preview: { bg: string; surface: string; border: string; text: string; muted: string; primary: string; primaryFg: string; radius: number; button: number };
}

export const LIGHT_DESIGNS: Design[] = [
  {
    id: 'autosend',
    name: 'AutoSend',
    blurb: 'Warm stone and one electric indigo.',
    themeColor: '#615fff',
    preview: { bg: '#fafaf9', surface: '#ffffff', border: '#e7e5e4', text: '#292524', muted: '#79716b', primary: '#615fff', primaryFg: '#ffffff', radius: 12, button: 8 },
  },
  {
    id: 'boords',
    name: 'Boords',
    blurb: 'Cream paper with an amber pencil mark.',
    themeColor: '#e8aa42',
    preview: { bg: '#fafaf5', surface: '#ffffff', border: '#cecdca', text: '#121212', muted: '#4d4d4d', primary: '#e8aa42', primaryFg: '#121212', radius: 8, button: 6 },
  },
  {
    id: 'switchlit',
    name: 'Switch-Lit',
    blurb: 'Inked editorial grid, black hairlines.',
    themeColor: '#f9f9f7',
    preview: { bg: '#f9f9f7', surface: '#f9f9f7', border: '#000000', text: '#000000', muted: '#4a4a47', primary: '#000000', primaryFg: '#f9f9f7', radius: 12, button: 6 },
  },
];

export const DARK_DESIGNS: Design[] = [
  {
    id: 'autosend',
    name: 'AutoSend',
    blurb: 'Warm stone, darkened.',
    themeColor: '#0c0a09',
    preview: { bg: '#0c0a09', surface: '#1c1917', border: '#292524', text: '#fafaf9', muted: '#a8a29e', primary: '#615fff', primaryFg: '#ffffff', radius: 12, button: 8 },
  },
  {
    id: 'datalands',
    name: 'Datalands',
    blurb: 'Black void, neon magenta, capsules.',
    themeColor: '#000000',
    preview: { bg: '#000000', surface: '#1d1a1a', border: '#2e2a2a', text: '#ffffff', muted: '#bdb8b8', primary: '#fc74dd', primaryFg: '#1d1a1a', radius: 18, button: 99 },
  },
  {
    id: 'framer',
    name: 'Framer',
    blurb: 'Cinematic black, blue traces edges.',
    themeColor: '#000000',
    preview: { bg: '#000000', surface: '#080808', border: '#242424', text: '#ffffff', muted: '#999999', primary: '#ffffff', primaryFg: '#000000', radius: 14, button: 99 },
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    blurb: 'Near-black stage, flat white buttons.',
    themeColor: '#121212',
    preview: { bg: '#121212', surface: '#1a1a1a', border: '#303030', text: '#ffffff', muted: '#999999', primary: '#ffffff', primaryFg: '#121212', radius: 4, button: 4 },
  },
];

export function isDesignId(value: unknown, list: Design[]): value is DesignId {
  return typeof value === 'string' && list.some((d) => d.id === value);
}
