import { cn } from "@/lib/cn";

interface StatusIndicatorProps {
  label: string;
  /** Emit a slow, faint ping from the square. */
  pulse?: boolean;
  className?: string;
}

/** Small green square + label, e.g. ■ OPEN. */
export function StatusIndicator({ label, pulse = false, className }: StatusIndicatorProps) {
  return (
    <span className={cn("t-label inline-flex items-center gap-2 text-accent", className)}>
      <span aria-hidden="true" className="relative inline-block size-[7px] shrink-0 bg-accent">
        {pulse && <span className="absolute inset-0 animate-status-ping bg-accent" />}
      </span>
      {label}
    </span>
  );
}
