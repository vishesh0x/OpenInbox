// The themes people can pick. Every theme has a light and a dark version; the Light / Dark / System
// setting decides which one shows. The colours, corners and type of each live in designs.css (and
// index.css for the default, Stone); this file only names them for the picker.
export type DesignId = 'stone' | 'paper' | 'ink' | 'neon' | 'noir' | 'stage';

export interface Design {
  id: DesignId;
  name: string;
  blurb: string;
}

export const DESIGNS: Design[] = [
  { id: 'stone', name: 'Stone', blurb: 'Warm stone and one electric indigo.' },
  { id: 'paper', name: 'Paper', blurb: 'Cream paper with an amber pencil mark.' },
  { id: 'ink', name: 'Ink', blurb: 'Black hairlines and a lime highlighter.' },
  { id: 'neon', name: 'Neon', blurb: 'Capsule controls and a magenta spark.' },
  { id: 'noir', name: 'Noir', blurb: 'Cinematic black with a blue edge.' },
  { id: 'stage', name: 'Stage', blurb: 'Flat, squared and out of the way.' },
];

export function isDesignId(value: unknown): value is DesignId {
  return typeof value === 'string' && DESIGNS.some((d) => d.id === value);
}
