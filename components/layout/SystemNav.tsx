"use client";

import { MapPin } from "lucide-react";
import { motion } from "motion/react";
import { location, navItems } from "@/data/navigation";
import { system } from "@/data/system";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useLocalTime } from "@/hooks/useLocalTime";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";

/** Sticky top bar: system mark, numbered section nav, location + local time. */
export function SystemNav() {
  const time = useLocalTime(location.timeZone);
  const { active, select } = useActiveSection(navItems);

  /**
   * Smooth-scroll to the section ourselves (instead of the default anchor jump) so the highlight can
   * be locked during the scroll. Falls back to the normal anchor behaviour if the target is missing.
   */
  const jump = (event: React.MouseEvent<HTMLAnchorElement>, index: string, target: string) => {
    const el = document.getElementById(target);
    if (!el) return;
    event.preventDefault();
    select(index);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  };

  return (
    <motion.header
      variants={reveal}
      className="sticky top-0 z-40 -mx-3 bg-bg/95 px-3 pb-3 sm:-mx-6 sm:px-6"
    >
      <div className="grid grid-cols-[1fr_auto] items-center border border-line bg-panel lg:grid-cols-[1fr_auto_1fr]">
        {/* Left: mark + system name */}
        <div className="t-label flex h-10 items-center gap-2.5 px-3 sm:px-4">
          <span className="text-accent">&lt;/&gt;</span>
          <span className="text-fg">{system.name}</span>
          <span className="hidden normal-case text-dim xl:inline">{system.version}</span>
        </div>

        {/* Center: numbered section navigation. On small screens it wraps onto its own row. */}
        <nav
          aria-label="Sections"
          className="order-last col-span-2 border-t border-line px-2 py-1.5 lg:order-none lg:col-span-1 lg:border-t-0 lg:px-0 lg:py-0"
        >
          <ul className="grid grid-cols-9 gap-1 lg:flex lg:h-10 lg:items-center">
            {navItems.map((item) => {
              const isActive = item.index === active;
              const base =
                "t-label grid h-6 place-items-center border px-0 tabular-nums transition-colors duration-150 lg:min-w-10";
              return (
                <li key={item.index}>
                  {item.target ? (
                    <a
                      href={`#${item.target}`}
                      title={item.label}
                      aria-label={`${item.index} ${item.label.replaceAll("_", " ")}`}
                      aria-current={isActive ? "location" : undefined}
                      onClick={(e) => jump(e, item.index, item.target!)}
                      className={cn(
                        base,
                        isActive
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-transparent text-muted hover:border-line-strong hover:text-fg",
                      )}
                    >
                      {item.index}
                    </a>
                  ) : (
                    // Reserved slot: keeps the numbering visible but is not a link.
                    <span
                      aria-disabled="true"
                      title="Reserved"
                      className={cn(base, "cursor-default border-transparent text-dim/60")}
                    >
                      {item.index}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right: location + local time */}
        <div className="t-label flex h-10 items-center justify-end gap-2 px-3 text-[10px] sm:gap-2.5 sm:px-4 sm:text-[11px]">
          <MapPin aria-hidden="true" size={12} strokeWidth={1.5} className="hidden text-accent sm:block" />
          <span className="text-muted">{location.label}</span>
          <span aria-hidden="true" className="text-dim">
            |
          </span>
          <time className="tabular-nums text-fg" aria-label={`${location.label} local time`}>
            {time}
          </time>
        </div>
      </div>
    </motion.header>
  );
}
