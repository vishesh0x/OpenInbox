import { useRef } from 'react';
import { cn } from '../lib/utils';
import { DESIGNS, type DesignId } from '../lib/designs';

// One small page in a theme's own colours and corners, light or dark. It reads the theme's real
// tokens (the data-preview selectors in designs.css and index.css), so it cannot drift from the app.
function Sample({ id, mode }: { id: DesignId; mode: 'light' | 'dark' }) {
  return (
    <div
      aria-hidden
      data-design={id}
      data-preview={mode}
      className="flex-1 border p-1.5"
      style={{ background: 'var(--bg)', borderColor: 'var(--border)', borderRadius: 'min(var(--radius-xl), 12px)' }}
    >
      <div className="border p-1.5" style={{ background: 'var(--surface)', borderColor: 'var(--border)', borderRadius: 'min(var(--radius-xl), 8px)' }}>
        <div className="h-1.5 w-3/4 rounded-full" style={{ background: 'var(--text)' }} />
        <div className="mt-1 h-1.5 w-1/2 rounded-full" style={{ background: 'var(--text-muted)' }} />
        <div className="mt-2 grid h-3.5 w-9 place-items-center" style={{ background: 'var(--primary)', borderRadius: 'min(var(--radius-btn), 8px)' }}>
          <div className="h-1 w-4 rounded-full" style={{ background: 'var(--primary-fg)', opacity: 0.8 }} />
        </div>
      </div>
    </div>
  );
}

// A row of themes to pick from, each shown in light and dark. It is one radio group: the picked
// theme is the tab stop and the arrow keys move the pick.
export function DesignPicker({ label, value, onChange }: { label: string; value: DesignId; onChange: (id: DesignId) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (i: number, step: number) => {
    const next = (i + step + DESIGNS.length) % DESIGNS.length;
    onChange(DESIGNS[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2 lg:grid-cols-3">
      {DESIGNS.map((d, i) => {
        const on = d.id === value;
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
            <div className="flex gap-1.5">
              <Sample id={d.id} mode="light" />
              <Sample id={d.id} mode="dark" />
            </div>
            <div className="mt-2 px-0.5 text-[13px] font-medium">{d.name}</div>
            <div className="px-0.5 text-xs text-muted text-pretty">{d.blurb}</div>
          </button>
        );
      })}
    </div>
  );
}
