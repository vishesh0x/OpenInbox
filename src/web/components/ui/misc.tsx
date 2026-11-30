import { useEffect, useState, type ReactNode } from 'react';
import { Check, CircleCheck, CircleX, Copy, Info, LoaderCircle, RotateCw, TriangleAlert } from './icons';
import { cn, copyText } from '../../lib/utils';
import { hue, initials } from '../../lib/format';
import { useDelayedFlag } from '../../lib/useDelayedFlag';
import { Button } from './button';

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle className={cn('h-4 w-4 animate-spin text-muted', className)} />;
}

// Shown while a page loads: the page's own shape (title, description, a card of rows) instead of a
// lone spinner. Nothing appears for the first 300ms, since a loader that quick is only a flicker.
// The space is kept either way so the page does not jump when the content arrives.
export function PageSpinner() {
  const show = useDelayedFlag(true, 300);
  return (
    <div role="status" aria-busy="true" className="flex min-h-48 flex-col gap-5">
      <span className="sr-only">Loading</span>
      {show && (
        <div aria-hidden className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-3.5 w-72 max-w-full" />
          </div>
          <Card>
            {[56, 44, 64, 40, 52, 48].map((w, i) => (
              <div key={i} className="flex h-14 items-center gap-3 border-b border-border px-5 last:border-b-0">
                <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-3.5" style={{ width: `${w}%` }} />
                  <Skeleton className="h-3" style={{ width: `${Math.max(w - 22, 20)}%` }} />
                </div>
                <Skeleton className="hidden h-5 w-16 rounded-full sm:block" />
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('rounded-xl border border-border bg-surface shadow-card', className)}>{children}</div>;
}

export function CardHeader({ title, description, action, icon }: { title: ReactNode; description?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
      <div className="flex min-w-0 items-center gap-3">
        {icon && <div className="shrink-0 text-faint [&>svg,&>[data-useanimations]]:h-4 [&>svg,&>[data-useanimations]]:w-4">{icon}</div>}
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-fg">{title}</h3>
          {description && <p className="text-[12.5px] text-muted text-pretty">{description}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
const tones: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-muted',
  primary: 'bg-primary-soft text-primary-text',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
};
const dots: Record<Tone, string> = { neutral: 'bg-faint', primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger' };

// Tag-shaped badge; `pill` makes it round, for statuses.
export function Badge({ tone = 'neutral', pill, children, className }: { tone?: Tone; pill?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex h-[22px] items-center gap-1.5 px-2 text-xs font-medium whitespace-nowrap [&>svg,&>[data-useanimations]]:h-3 [&>svg,&>[data-useanimations]]:w-3', pill ? 'rounded-full' : 'rounded-md', tones[tone], className)}>
      {children}
    </span>
  );
}

// Status pill with a dot: Connected, Verified, Pending.
export function StatusPill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={cn('inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-[11.5px] font-medium whitespace-nowrap', tones[tone])}>
      <span className={cn('h-1.5 w-1.5 rounded-full', tone === 'neutral' ? 'bg-border-strong' : dots[tone])} />
      {children}
    </span>
  );
}

// A dot with a soft ring of the same tone.
export function StatusDot({ tone }: { tone: Tone }) {
  const ring = { neutral: 'ring-surface-2', primary: 'ring-primary-soft', success: 'ring-success-soft', warning: 'ring-warning-soft', danger: 'ring-danger-soft' }[tone];
  return <span className={cn('inline-block h-2 w-2 shrink-0 rounded-full ring-3', dots[tone], ring)} />;
}

export function Alert({ tone = 'neutral', title, children, action }: { tone?: Tone; title?: ReactNode; children?: ReactNode; action?: ReactNode }) {
  const Icon = tone === 'success' ? CircleCheck : tone === 'danger' ? CircleX : tone === 'warning' ? TriangleAlert : Info;
  const border = { neutral: 'border-border', primary: 'border-primary/20', success: 'border-success/20', warning: 'border-warning/25', danger: 'border-danger/25' }[tone];
  return (
    <div className={cn('flex gap-2.5 rounded-xl border px-3.5 py-2.5 text-[13px]', tones[tone], border)}>
      <Icon className="mt-0.5 h-[15px] w-[15px] shrink-0" />
      <div className="min-w-0 flex-1 text-pretty">
        {title && <div className="font-semibold">{title}</div>}
        {children && <div className={cn(title && 'mt-0.5', tone !== 'neutral' && 'text-fg/80')}>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}

// Rounded icon square used by empty states, dialogs and list rows.
export function IconTile({ tone = 'neutral', size = 46, children, className }: { tone?: Tone; size?: number; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn('grid shrink-0 place-items-center [&>svg,&>[data-useanimations]]:h-[45%] [&>svg,&>[data-useanimations]]:w-[45%]', tones[tone], className)}
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.28) }}
    >
      {children}
    </div>
  );
}

export type EmptySize = 'page' | 'card' | 'row' | 'menu';

// What to show where there is nothing to show. Pick the size by the space it fills:
//   page: a page or large panel (picture, title, description, actions, centred);
//   card: a card or sidebar panel (small tile, title, an action at the end);
//   row:  one part of a list (a line of text, an optional action);
//   menu: a menu or picker (one muted line).
// `live` announces the text politely, for results that change as someone types.
export function EmptyState({
  icon,
  title,
  children,
  action,
  tone = 'neutral',
  size = 'page',
  live,
}: {
  icon?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  tone?: Tone;
  size?: EmptySize;
  live?: boolean;
}) {
  const role = live ? 'status' : undefined;
  if (size === 'menu') {
    return (
      <div role={role} className="px-3 py-2 text-[13px] text-muted">
        {title}
      </div>
    );
  }
  if (size === 'row') {
    return (
      <div role={role} className="flex min-h-10 items-center gap-3 px-5 py-2.5 text-[13px] text-muted">
        <span className="min-w-0 flex-1 text-pretty">{title}</span>
        {action}
      </div>
    );
  }
  if (size === 'card') {
    return (
      <div role={role} className="animate-empty-in flex items-center gap-3 px-4 py-3">
        {icon && (
          <div aria-hidden className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl [&>svg,&>[data-useanimations]]:h-[22px] [&>svg,&>[data-useanimations]]:w-[22px]', tones[tone])}>
            {icon}
          </div>
        )}
        <div className="min-w-0 flex-1 text-[13.5px] font-medium text-fg text-pretty">{title}</div>
        {action}
      </div>
    );
  }
  return (
    <div role={role} className="animate-empty-in flex flex-col items-center justify-center px-8 py-12 text-center">
      {icon && (
        <div aria-hidden className={cn('mb-3.5 grid h-12 w-12 place-items-center rounded-2xl [&>svg,&>[data-useanimations]]:h-[22px] [&>svg,&>[data-useanimations]]:w-[22px]', tones[tone])}>
          {icon}
        </div>
      )}
      <div className="text-[15px] font-semibold text-fg">{title}</div>
      {children && <div className="mt-1 max-w-xs text-[13px] text-muted text-pretty">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// Shown in place of content that could not be loaded. It says what failed and that nothing was
// lost, never what the server or network returned (that goes to the console). Try again turns its
// own icon while it retries.
export function LoadFailed({ what, onRetry, error, size = 'page' }: { what: string; onRetry: () => unknown; error?: unknown; size?: EmptySize }) {
  const [retrying, setRetrying] = useState(false);
  useEffect(() => {
    if (error) console.error(`Could not load ${what}`, error);
  }, [error, what]);
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const retry = (
    <Button
      size="sm"
      variant="secondary"
      disabled={retrying}
      icon={<RotateCw className={cn('h-3.5 w-3.5', retrying && 'animate-spin')} />}
      onClick={() => {
        setRetrying(true);
        void Promise.resolve(onRetry()).finally(() => setRetrying(false));
      }}
    >
      Try again
    </Button>
  );
  return (
    <EmptyState icon={<TriangleAlert />} tone="warning" size={size} title={`Couldn’t load ${what}`} action={retry} live>
      {offline ? 'You’re offline. This will load when the connection is back.' : 'The connection dropped or the server didn’t answer. Nothing was lost.'}
    </EmptyState>
  );
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border border-b-2 border-border-strong bg-surface px-[5px] font-mono text-[11px] leading-none font-medium text-muted',
        className,
      )}
    >
      {children}
    </kbd>
  );
}

// Initials on a soft tint of a color derived from the address, or the sender's BIMI logo when the
// server has one for a message that passed DMARC.
export function Avatar({ name, address, size = 32, logo }: { name: string; address: string; size?: number; logo?: string | null }) {
  const [broken, setBroken] = useState(false);
  const col = `oklch(0.66 0.14 ${hue(address || name)})`;
  if (logo && !broken) {
    const domain = address.slice(address.lastIndexOf('@') + 1);
    return (
      <img
        src={logo}
        alt=""
        title={`Logo published by ${domain}`}
        onError={() => setBroken(true)}
        className="shrink-0 rounded-full border border-border bg-white object-contain"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-semibold"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(9, Math.round(size * 0.36)),
        background: `color-mix(in oklch, ${col} 22%, var(--surface))`,
        color: `color-mix(in oklch, ${col} 75%, var(--text))`,
      }}
      aria-hidden
    >
      {initials(name || address)}
    </div>
  );
}

export function CopyButton({ text, label = 'Copy', className }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium transition-colors',
        done ? 'bg-success-soft text-success' : 'text-muted hover:bg-surface-2 hover:text-fg',
        className,
      )}
      onClick={async () => {
        await copyText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? 'Copied' : label}
    </button>
  );
}

export function Meter({ value, max, tone, className }: { value: number; max: number; tone?: Tone; className?: string }) {
  const p = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const t = tone ?? (p >= 90 ? 'danger' : p >= 80 ? 'warning' : 'primary');
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-3', className)}>
      <div className={cn('h-full rounded-full transition-[width] duration-500', dots[t])} style={{ width: `${Math.max(p, value > 0 ? 1.5 : 0)}%` }} />
    </div>
  );
}

export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={cn('animate-pulse rounded bg-surface-3 motion-reduce:animate-none', className)} style={style} />;
}

export function Tabs<T extends string>({ value, onChange, tabs, children }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: ReactNode; count?: number; tone?: Tone }[]; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-border">
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          onClick={() => onChange(t.value)}
          className={cn(
            'flex h-[38px] items-center gap-1.5 px-3 text-[13px] font-medium transition-colors',
            value === t.value ? 'text-fg shadow-[inset_0_-2px_0_var(--primary)]' : 'text-muted hover:text-fg',
          )}
        >
          {t.label}
          {!!t.count && <span className={cn('grid h-[18px] min-w-[18px] place-items-center rounded-full px-1.5 text-[11px] font-semibold', tones[t.tone ?? 'neutral'])}>{t.count}</span>}
        </button>
      ))}
      {children && <div className="ml-auto flex items-center gap-2 pb-1.5">{children}</div>}
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl leading-tight font-semibold tracking-[-0.025em] text-fg">{title}</h1>
        {description && <p className="mt-1.5 max-w-[680px] text-[13.5px] text-muted text-pretty">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
