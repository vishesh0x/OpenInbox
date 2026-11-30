import { useEffect, useRef, useState } from 'react';

// One rule for every wait: a loader that would show for under `delay` ms never shows (it would only
// flicker), and once it has shown it stays at least `minVisible` ms. Returns whether to show it.
export function useDelayedFlag(active: boolean, delay = 300, minVisible = 500): boolean {
  const [show, setShow] = useState(false);
  const shownAt = useRef(0);
  useEffect(() => {
    if (active) {
      if (show) return;
      const t = setTimeout(() => {
        shownAt.current = Date.now();
        setShow(true);
      }, delay);
      return () => clearTimeout(t);
    }
    if (!show) return;
    const t = setTimeout(() => setShow(false), Math.max(0, minVisible - (Date.now() - shownAt.current)));
    return () => clearTimeout(t);
  }, [active, show, delay, minVisible]);
  return show;
}
