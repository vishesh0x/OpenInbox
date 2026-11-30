import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/utils';
import { useAnchoredPlacement } from '../../lib/place';

// Label tooltips. Hover waits 500ms before showing; after a label hides, the next one anywhere
// shows at once for 400ms, so moving along a toolbar reads as one label that moves. Focus shows the
// label at once. Pressing the trigger hides it until the pointer has left and come back. It is
// placed by measurement: below its trigger, flipped above when there is no room, shifted into the
// window. Touch has no hover, so mouse events that follow a tap are ignored.
const OPEN_DELAY = 500;
const GROUP_WINDOW = 400;
let lastHiddenAt = 0;

const canHover = () => window.matchMedia('(hover: hover)').matches;

export function Tooltip({ content, shortcut, rich, children }: { content: ReactNode; shortcut?: string; rich?: boolean; children: ReactElement<Record<string, unknown>> }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const anchor = useRef<HTMLElement | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const show = (el: HTMLElement, delay: number) => {
    anchor.current = el;
    clearTimeout(timer.current);
    if (delay === 0) setOpen(true);
    else timer.current = setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen((was) => {
      if (was) lastHiddenAt = Date.now();
      return false;
    });
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    window.addEventListener('scroll', hide, true);
    window.addEventListener('mousedown', hide, true);
    window.addEventListener('keydown', key, true);
    return () => {
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('mousedown', hide, true);
      window.removeEventListener('keydown', key, true);
    };
  }, [open]);

  const placement = useAnchoredPlacement(open, anchor, box, { side: 'bottom', align: 'center', gap: 6 });

  const props = children.props as Record<string, ((e: React.SyntheticEvent<HTMLElement>) => void) | undefined>;
  const child = cloneElement(children, {
    'aria-describedby': open && content ? id : undefined,
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      props.onMouseEnter?.(e);
      if (!canHover()) return;
      show(e.currentTarget, Date.now() - lastHiddenAt < GROUP_WINDOW ? 0 : OPEN_DELAY);
    },
    onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
      props.onMouseLeave?.(e);
      hide();
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      props.onFocus?.(e);
      if (e.currentTarget.matches(':focus-visible')) show(e.currentTarget, 0);
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      props.onBlur?.(e);
      hide();
    },
  });

  return (
    <>
      {child}
      {open &&
        content &&
        createPortal(
          <div
            ref={box}
            id={id}
            role="tooltip"
            className={cn(
              'pointer-events-none fixed z-[70] bg-fg text-xs text-bg shadow-pop animate-fade-in',
              rich ? 'w-max max-w-[min(320px,calc(100vw-32px))] rounded-lg px-3 py-2.5' : 'flex h-[26px] items-center gap-2.5 rounded-lg px-2 font-medium whitespace-nowrap',
            )}
            // Hidden until measured, so it never flashes in the wrong place.
            style={placement ? { left: placement.left, top: placement.top } : { left: 0, top: 0, visibility: 'hidden' }}
          >
            {content}
            {shortcut && <span className="inline-flex h-4 min-w-4 items-center justify-center rounded bg-bg/20 px-1 font-mono text-[10.5px] leading-none">{shortcut}</span>}
          </div>,
          document.body,
        )}
    </>
  );
}
