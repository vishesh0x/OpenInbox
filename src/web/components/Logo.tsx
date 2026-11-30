import { APP_NAME } from '../../shared/constants';

// The VR monogram. It keeps its own orange in light and dark mode; there is no tile behind it.
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" aria-hidden>
      <path fill="#f08a1c" d="M18.5 32 L66.5 32 L93.9 134.4 L121.4 32 L169.4 32 L117.9 224 L69.9 224 Z M169.4 32 H177.4 A56 56 0 0 1 177.4 144 L139.3 144 Z M125.5 120 L177.5 120 L237.5 224 L185.5 224 Z M159.2 70 L149.5 106 H177.4 A18 18 0 0 0 177.4 70 Z" />
    </svg>
  );
}

export function Logo({ name = APP_NAME }: { name?: string }) {
  return (
    <div className="flex items-center gap-2">
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-tight text-fg">{name}</span>
    </div>
  );
}
