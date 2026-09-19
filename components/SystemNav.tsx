"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MapPin } from "lucide-react";
import { motion } from "motion/react";
import { location, navItems } from "@/data/navigation";
import { system } from "@/data/system";
import { cn } from "@/lib/cn";
import { reveal } from "@/lib/motion";

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: location.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function subscribeToClock(onChange: () => void) {
  const id = window.setInterval(onChange, 250);
  return () => window.clearInterval(id);
}

/** Current New Zealand time as HH:MM:SS. Renders a stable placeholder on the server. */
function useNewZealandTime() {
  return useSyncExternalStore(
    subscribeToClock,
    () => timeFormat.format(new Date()),
    () => "--:--:--",
  );
}

/** Which numbered section is "current": last one whose top has passed 35% of the viewport. */
function useActiveSection() {
  const [active, setActive] = useState(navItems[0].index);
  const lockUntil = useRef(0);

  useEffect(() => {
    const targets = navItems.flatMap((item) => {
      const el = item.target ? document.getElementById(item.target) : null;
      return el ? [{ index: item.index, el }] : [];
    });
    let raf = 0;

    const update = () => {
      raf = 0;
      if (performance.now() < lockUntil.current) return;
      if (window.scrollY < 8) return setActive(targets[0].index);
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        // The lowest section on the page, which is not necessarily the highest-numbered one.
        const lowest = targets.reduce((a, b) =>
          b.el.getBoundingClientRect().top > a.el.getBoundingClientRect().top ? b : a,
        );
        return setActive(lowest.index);
      }
      const line = window.innerHeight * 0.35;
      let best = targets[0].index;
      let bestTop = -Infinity;
      for (const { index, el } of targets) {
        const top = el.getBoundingClientRect().top;
        if (top <= line && top > bestTop) {
          best = index;
          bestTop = top;
        }
      }
      setActive(best);
    };
    const schedule = () => {
      raf ||= requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  /** Set the active item immediately and ignore scroll-spy while the smooth scroll runs. */
  const select = (index: string) => {
    lockUntil.current = performance.now() + 900;
    setActive(index);
  };

  return { active, select };
}

/** Sticky top bar: system mark, numbered section nav, location + local time. */
export function SystemNav() {
  const time = useNewZealandTime();
  const { active, select } = useActiveSection();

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

        {/* Center: numbered section navigation */}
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
