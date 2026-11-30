// Placement for anchored overlays (menus, tooltips). One place decides where a box goes so every
// overlay gets the same behavior at the edges of the window:
//   - stays inside the window less ROOM on each side, and clear of fixed bars;
//   - prefers one side of its trigger, flips to the other when that side has no room;
//   - shifts along the side to stay on screen;
//   - when it is still too tall, its height is capped to the room (the caller scrolls inside it).
import { useLayoutEffect, useState, type RefObject } from 'react';
import { computePlacement, type Placement } from '../../shared/placement';

export { ROOM, type Placement } from '../../shared/placement';

// Fixed bars (a sticky header, the composer stack) publish their size as CSS variables on <html>,
// so overlays stay clear of them without knowing which page they are on.
function bars(): { top: number; bottom: number } {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string) => Number.parseFloat(style.getPropertyValue(name)) || 0;
  return { top: read('--overlay-top'), bottom: read('--overlay-bottom') };
}

// Places `box` against `anchor` once it is mounted, and again on scroll, on resize and when the box
// changes size. Returns null until the first measurement, so callers can keep it hidden until then.
export function useAnchoredPlacement(
  active: boolean,
  anchor: RefObject<HTMLElement | null>,
  box: RefObject<HTMLElement | null>,
  opts: { side?: 'top' | 'bottom'; align?: 'start' | 'end' | 'center'; gap?: number },
): Placement | null {
  const [placement, setPlacement] = useState<Placement | null>(null);
  const { side, align, gap } = opts;
  useLayoutEffect(() => {
    if (!active) {
      setPlacement(null);
      return;
    }
    const update = () => {
      const a = anchor.current;
      const b = box.current;
      if (!a || !b) return;
      // scrollHeight is the natural height even while max-height is capping the box.
      const viewport = { width: document.documentElement.clientWidth, height: window.innerHeight };
      const next = computePlacement(viewport, bars(), a.getBoundingClientRect(), { width: b.offsetWidth, height: b.scrollHeight }, { side, align, gap });
      setPlacement((prev) => (prev && prev.left === next.left && prev.top === next.top && prev.maxHeight === next.maxHeight && prev.side === next.side ? prev : next));
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    const observer = new ResizeObserver(update);
    if (box.current) observer.observe(box.current);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      observer.disconnect();
    };
  }, [active, anchor, box, side, align, gap]);
  return placement;
}
