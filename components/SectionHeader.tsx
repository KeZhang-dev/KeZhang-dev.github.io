import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface SectionHeaderProps {
  id: string;
  /** System label, e.g. "BIOGRAPHY". */
  label: string;
  /** Section number, e.g. "002". */
  index: string;
  icon?: LucideIcon;
  /** Small right-aligned annotation. */
  meta?: ReactNode;
  /** Overrides when `meta` is visible (default: from 360px up). */
  metaClassName?: string;
}

/** Bracket-style section label: [ LABEL / 000 ] followed by a tick ruler. */
export function SectionHeader({ id, label, index, icon: Icon, meta, metaClassName }: SectionHeaderProps) {
  return (
    <header className="flex h-10 items-center gap-3 border-b border-line px-4 sm:px-5">
      <h2 id={id} className="t-label whitespace-nowrap">
        <span className="text-dim">[</span>{" "}
        <span className="text-accent">{label}</span>{" "}
        <span className="text-dim">/</span>{" "}
        <span className="text-muted">{index}</span>{" "}
        <span className="text-dim">]</span>
      </h2>
      <span
        aria-hidden="true"
        className="h-1.5 min-w-0 flex-1 bg-[repeating-linear-gradient(90deg,var(--color-line-strong)_0,var(--color-line-strong)_1px,transparent_1px,transparent_6px)]"
      />
      {meta && (
        <span
          className={`t-label hidden whitespace-nowrap text-[10px] text-dim ${metaClassName ?? "min-[360px]:inline"}`}
        >
          {meta}
        </span>
      )}
      {Icon && (
        <Icon
          aria-hidden="true"
          size={13}
          strokeWidth={1.5}
          className={`shrink-0 text-dim ${meta ? "hidden sm:block" : ""}`}
        />
      )}
    </header>
  );
}
