// Pure placement math for anchored overlays (menus, tooltips). No DOM here, so it can be tested.
// Rules: stay inside the viewport less ROOM on each side and clear of fixed bars; prefer one side
// of the trigger and flip to the other when the preferred side is too small and the other is
// better; shift along the side into the room; report the room so the caller can cap its height.
export const ROOM = 16;

export interface Rect {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
}

export interface Placement {
  left: number;
  top: number;
  // Room on the chosen side; callers cap their height to it and scroll inside.
  maxHeight: number;
  side: 'top' | 'bottom';
}

export function computePlacement(
  viewport: { width: number; height: number },
  bars: { top: number; bottom: number },
  anchor: Rect,
  box: { width: number; height: number },
  opts: { side?: 'top' | 'bottom'; align?: 'start' | 'end' | 'center'; gap?: number } = {},
): Placement {
  const { side: preferred = 'bottom', align = 'start', gap = 8 } = opts;
  const room = {
    bottom: viewport.height - bars.bottom - ROOM - anchor.bottom - gap,
    top: anchor.top - gap - (bars.top + ROOM),
  };
  const other = preferred === 'bottom' ? 'top' : 'bottom';
  const side = box.height > room[preferred] && room[other] > room[preferred] ? other : preferred;

  const maxHeight = Math.max(room[side], 0);
  const height = Math.min(box.height, maxHeight);
  const top = side === 'bottom' ? anchor.bottom + gap : anchor.top - gap - height;

  let left = align === 'end' ? anchor.right - box.width : align === 'center' ? anchor.left + anchor.width / 2 - box.width / 2 : anchor.left;
  left = Math.min(Math.max(left, ROOM), Math.max(viewport.width - ROOM - box.width, ROOM));
  return { left, top, maxHeight, side };
}
