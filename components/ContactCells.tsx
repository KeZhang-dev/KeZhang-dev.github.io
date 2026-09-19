"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { contact, fakeLocations } from "@/data/contact";
import { cn } from "@/lib/cn";

const CELL =
  "group relative flex min-w-0 flex-col gap-2.5 border-b border-r border-line px-4 py-4 transition-colors duration-200 sm:px-5";
const CELL_LINK = "hover:bg-accent/[0.05]";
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

/** Email: plain text plus a small copy icon (no navigation). */
export function EmailCell() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(contact.email);
      ok = true;
    } catch {
      // Clipboard API unavailable (e.g. insecure context): fall back to a temporary selection.
      const area = document.createElement("textarea");
      area.value = contact.email;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch {}
      area.remove();
    }
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  }, []);

  return (
    <li className={CELL}>
      <CellHead label="EMAIL" tag={copied ? "COPIED" : "C/01"} tagActive={copied} />
      <div className="flex items-center justify-between gap-3">
        <span className={VALUE}>{contact.email}</span>
        <button
          type="button"
          onClick={copy}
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

const NOISE = "#@%&/\\<>01_=+*";
const TICK_MS = 55;
/** Touch has no "leave" event, so a tap plays a short burst instead of running until the next tap. */
const TOUCH_BURST_MS = 1200;

/** Random decoy string, sometimes with a few characters corrupted. */
function glitch(previous: string) {
  let next = previous;
  while (next === previous) next = fakeLocations[Math.floor(Math.random() * fakeLocations.length)];
  if (Math.random() < 0.3) {
    const chars = [...next];
    for (let n = 1 + Math.floor(Math.random() * 3); n > 0; n--) {
      const at = Math.floor(Math.random() * chars.length);
      if (chars[at] !== " ") chars[at] = NOISE[Math.floor(Math.random() * NOISE.length)];
    }
    next = chars.join("");
  }
  return next;
}

/** Location: real value at rest; rapid fake-location cycling only while the pointer is over the cell. */
export function LocationCell() {
  const [shown, setShown] = useState<string>(contact.location);
  const [active, setActive] = useState(false);
  const interval = useRef(0);
  const stopTimer = useRef(0);

  const stop = useCallback(() => {
    window.clearInterval(interval.current);
    window.clearTimeout(stopTimer.current);
    interval.current = 0;
    setActive(false);
    setShown(contact.location);
  }, []);

  const start = useCallback(
    (e: React.PointerEvent) => {
      if (interval.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setActive(true);
      interval.current = window.setInterval(() => setShown((s) => glitch(s)), TICK_MS);
      if (e.pointerType === "touch") stopTimer.current = window.setTimeout(stop, TOUCH_BURST_MS);
    },
    [stop],
  );

  useEffect(
    () => () => {
      window.clearInterval(interval.current);
      window.clearTimeout(stopTimer.current);
    },
    [],
  );

  return (
    <li
      className={cn(CELL, CELL_LINK, "cursor-default")}
      onPointerEnter={start}
      onPointerLeave={stop}
      onPointerCancel={stop}
    >
      <CellHead label="LOCATION" tag={active ? "SCANNING" : "C/04"} tagActive={active} />
      <div className="flex items-center">
        <span className="sr-only">{contact.location}</span>
        <span
          aria-hidden="true"
          className={cn(VALUE, "transition-colors duration-100", active && "text-accent")}
        >
          {shown}
        </span>
      </div>
    </li>
  );
}
