/**
 * Thin "ruler" of 1px ticks that fills the remaining width of a header row, e.g.
 * `[ LABEL / 001 ] ||||||||||||||||`. Used by every bracketed section/category header.
 */
export function TickRule() {
  return (
    <span
      aria-hidden="true"
      className="h-1.5 min-w-0 flex-1 bg-[repeating-linear-gradient(90deg,var(--color-line-strong)_0,var(--color-line-strong)_1px,transparent_1px,transparent_6px)]"
    />
  );
}
