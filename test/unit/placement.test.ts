import { describe, expect, it } from 'vitest';
import { computePlacement, ROOM, type Rect } from '../../src/shared/placement';

const viewport = { width: 1000, height: 800 };
const noBars = { top: 0, bottom: 0 };
const trigger = (top: number, left = 400, width = 32, height = 32): Rect => ({ top, bottom: top + height, left, right: left + width, width });
const menu = { width: 220, height: 300 };

describe('computePlacement', () => {
  it('opens below its trigger, 8px away, when there is room', () => {
    const p = computePlacement(viewport, noBars, trigger(100), menu, { side: 'bottom', align: 'start' });
    expect(p.side).toBe('bottom');
    expect(p.top).toBe(132 + 8);
  });

  it('flips above when the last rows of a long page leave no room below', () => {
    const p = computePlacement(viewport, noBars, trigger(700), menu, { side: 'bottom' });
    expect(p.side).toBe('top');
    expect(p.top).toBe(700 - 8 - menu.height);
  });

  it('caps the height and stays inside the window when neither side fits', () => {
    const tall = { width: 220, height: 2000 };
    const p = computePlacement(viewport, noBars, trigger(400), tall, { side: 'bottom' });
    const bottomEdge = p.top + Math.min(tall.height, p.maxHeight);
    expect(p.top).toBeGreaterThanOrEqual(ROOM);
    expect(bottomEdge).toBeLessThanOrEqual(viewport.height - ROOM);
  });

  it('keeps clear of a fixed bottom bar', () => {
    const p = computePlacement(viewport, { top: 0, bottom: 120 }, trigger(560), menu, { side: 'bottom' });
    // Below the trigger only 800 - 120 - 16 - 592 - 8 = 64px remain, so it flips above.
    expect(p.side).toBe('top');
    const none = computePlacement(viewport, { top: 0, bottom: 120 }, trigger(300), menu, { side: 'bottom' });
    expect(none.top + menu.height).toBeLessThanOrEqual(viewport.height - 120 - ROOM);
  });

  it('keeps clear of a sticky header when flipped above', () => {
    const p = computePlacement(viewport, { top: 64, bottom: 0 }, trigger(720), { width: 220, height: 2000 }, { side: 'bottom' });
    expect(p.top).toBeGreaterThanOrEqual(64 + ROOM);
  });

  it('shifts sideways to stay 16px inside the right and left edges', () => {
    const right = computePlacement(viewport, noBars, trigger(100, 980, 20), menu, { align: 'start' });
    expect(right.left + menu.width).toBeLessThanOrEqual(viewport.width - ROOM);
    const left = computePlacement(viewport, noBars, trigger(100, 0, 20), menu, { align: 'end' });
    expect(left.left).toBe(ROOM);
  });

  it('centres a tooltip on its trigger and pulls it back from an edge', () => {
    const label = { width: 90, height: 26 };
    const mid = computePlacement(viewport, noBars, trigger(100, 500, 32), label, { align: 'center', gap: 6 });
    expect(mid.left).toBe(500 + 16 - 45);
    const edge = computePlacement(viewport, noBars, trigger(100, 990, 8), label, { align: 'center', gap: 6 });
    expect(edge.left + label.width).toBeLessThanOrEqual(viewport.width - ROOM);
  });
});
