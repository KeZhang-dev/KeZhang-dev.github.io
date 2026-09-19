"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import { contact, decoyLocations } from "@/data/contact";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useTextGlitch } from "@/hooks/useTextGlitch";
import { cn } from "@/lib/cn";

/*
 * The four CONTACT cells. Cells draw only their bottom/right border and the parent grid overlaps its
 * own right/bottom edge by 1px (see sections/Contact.tsx), so shared borders stay a single line.
 */
const CELL =
  "group relative flex min-w-0 flex-col gap-2.5 border-b border-r border-line px-4 py-4 transition-colors duration-200 sm:px-5";
const CELL_LINK = "hover:bg-accent/[0.05]";
/** Single line, truncated: guarantees a fixed cell height even while the location text glitches. */
const VALUE = "min-w-0 truncate font-mono text-[12px] leading-6 text-fg min-[380px]:text-[13.5px]";

function CellHead({ label, tag, tagActive }: { label: string; tag: string; tagActive?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="t-label text-[10px] text-muted">{label}</span>
      <span
        aria-hidden="true"
        className={cn(
          "t-label text-[9px] transition-colors duration-200",
          tagActive ? "text-accent" : "text-dim",
        )}
      >
        {tag}
      </span>
    </div>
  );
}

/** Email: plain text plus a small copy icon (no navigation). The cell tag doubles as the confirmation. */
export function EmailCell() {
  const { copied, copy } = useCopyToClipboard();

  return (
    <li className={CELL}>
      <CellHead label="EMAIL" tag={copied ? "COPIED" : "C/01"} tagActive={copied} />
      <div className="flex items-center justify-between gap-3">
        <span className={VALUE}>{contact.email}</span>
        <button
          type="button"
          onClick={() => copy(contact.email)}
          aria-label={copied ? "Email address copied" : "Copy email address"}
          className={cn(
            "grid size-6 shrink-0 place-items-center border transition-colors duration-200",
            copied
              ? "border-accent/60 text-accent"
              : "border-line-strong text-dim hover:border-accent/50 hover:text-accent",
          )}
        >
          {copied ? (
            <Check aria-hidden="true" size={12} strokeWidth={2} />
          ) : (
            <Copy aria-hidden="true" size={12} strokeWidth={1.5} />
          )}
        </button>
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </li>
  );
}

/** Whole cell is the link; the shown text is compact, the href is the full URL. */
export function LinkCell({
  label,
  tag,
  href,
  display,
}: {
  label: string;
  tag: string;
  href: string;
  display: string;
}) {
  return (
    // `contents` lets the <a> act as the grid cell while keeping valid <ul><li> markup.
    <li className="contents">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${label}: ${display} (opens in a new tab)`}
        className={cn(CELL, CELL_LINK)}
      >
        <CellHead label={label} tag={tag} />
        <div className="flex items-center justify-between gap-3">
          <span className={cn(VALUE, "transition-colors duration-200 group-hover:text-accent")}>
            {display}
          </span>
          <ArrowUpRight
            aria-hidden="true"
            size={13}
            strokeWidth={1.5}
            className="shrink-0 text-dim transition-colors duration-200 group-hover:text-accent"
          />
        </div>
      </a>
    </li>
  );
}

/** Location: the real value at rest; an easter-egg glitch through decoy places while hovered. */
export function LocationCell() {
  const { text, active, handlers } = useTextGlitch(contact.location, decoyLocations);

  return (
    <li className={cn(CELL, CELL_LINK, "cursor-default")} {...handlers}>
      <CellHead label="LOCATION" tag={active ? "SCANNING" : "C/04"} tagActive={active} />
      <div className="flex items-center">
        {/* Screen readers always get the real location, never the decoys. */}
        <span className="sr-only">{contact.location}</span>
        <span
          aria-hidden="true"
          className={cn(VALUE, "transition-colors duration-100", active && "text-accent")}
        >
          {text}
        </span>
      </div>
    </li>
  );
}
