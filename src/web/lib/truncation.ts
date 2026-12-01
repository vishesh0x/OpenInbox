// Text that is cut off with an ellipsis (the `truncate` and `line-clamp` classes) shows its full text
// as a tooltip on hover, and only while it is actually cut. One listener covers the whole app, so no
// component has to opt in.
export function watchTruncation(): void {
  document.addEventListener(
    'mouseover',
    (e) => {
      const el = (e.target as Element | null)?.closest?.('.truncate, [class*="line-clamp"]') as HTMLElement | null;
      if (!el) return;
      const cut = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
      const text = el.textContent?.trim();
      if (cut && text && !el.title) {
        el.title = text;
        el.dataset.autoTitle = '';
      } else if (!cut && el.dataset.autoTitle !== undefined) {
        el.removeAttribute('title');
        delete el.dataset.autoTitle;
      }
    },
    { passive: true },
  );
}
