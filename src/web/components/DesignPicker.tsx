import { useRef } from 'react';
import { cn } from '../lib/utils';
import type { Design, DesignId } from '../lib/designs';

// A row of designs to pick from, each with a small sample drawn in that design's own colours and
// corners. It is one radio group: the picked design is the tab stop and the arrow keys move the pick.
export function DesignPicker({ label, designs, value, onChange }: { label: string; designs: Design[]; value: DesignId; onChange: (id: DesignId) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (i: number, step: number) => {
    const next = (i + step + designs.length) % designs.length;
    onChange(designs[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {designs.map((d, i) => {
        const on = d.id === value;
        const p = d.preview;
        return (
          <button
            key={d.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(d.id)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                move(i, 1);
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                move(i, -1);
              }
            }}
            className={cn('rounded-xl border p-2 text-left transition-colors', on ? 'border-primary bg-primary-soft' : 'border-border hover:bg-surface-2')}
          >
            {/* The sample: a page, a card on it, two lines of text and a button, all in the design's own colours. */}
            <div aria-hidden className="border p-2" style={{ background: p.bg, borderColor: p.border, borderRadius: Math.min(p.radius, 12) }}>
              <div className="border p-2" style={{ background: p.surface, borderColor: p.border, borderRadius: Math.min(p.radius, 10) }}>
                <div className="h-1.5 w-3/4 rounded-full" style={{ background: p.text }} />
                <div className="mt-1.5 h-1.5 w-1/2 rounded-full" style={{ background: p.muted }} />
                <div className="mt-2.5 h-4 w-10" style={{ background: p.primary, borderRadius: Math.min(p.button, 8) }}>
                  <div className="mx-auto h-full w-5 py-[5px]">
                    <div className="h-full rounded-full" style={{ background: p.primaryFg, opacity: 0.8 }} />
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-2 px-0.5 text-[13px] font-medium">{d.name}</div>
            <div className="px-0.5 text-xs text-muted text-pretty">{d.blurb}</div>
          </button>
        );
      })}
    </div>
  );
}
