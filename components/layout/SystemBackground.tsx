/**
 * Fixed atmosphere layers: technical grid, film noise and scanlines.
 * All extremely low contrast and non-interactive.
 */
export function SystemBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <div className="sys-grid fixed inset-0 -z-10" />
      <div className="sys-noise fixed inset-0 -z-10" />
      <div className="sys-scan fixed inset-0 z-[100]" />
    </div>
  );
}
