import { useEffect, useRef, useState } from "react";
import type { NavItem } from "@/data/navigation";

/** After a nav click, ignore scroll-spy for this long so the smooth scroll cannot flicker the highlight. */
const SCROLL_LOCK_MS = 900;
/** A section counts as "current" once its top passes this fraction of the viewport height. */
const ACTIVATION_LINE = 0.35;

/**
 * Scroll-spy for the numbered nav: tracks which section is current.
 *
 * Sections are looked up by DOM position, not by nav order, because the order of sections on the
 * page is set in app/page.tsx and does not have to match the numbering.
 */
export function useActiveSection(items: readonly NavItem[]) {
  const [active, setActive] = useState(items[0].index);
  const lockUntil = useRef(0);

  useEffect(() => {
    const targets = items.flatMap((item) => {
      const el = item.target ? document.getElementById(item.target) : null;
      return el ? [{ index: item.index, el }] : [];
    });
    let frame = 0;

    const update = () => {
      frame = 0;
      if (performance.now() < lockUntil.current) return;

      // Page edges take priority: the top of the page is the first section and the very bottom is
      // the lowest one (short final sections may never reach the activation line).
      if (window.scrollY < 8) return setActive(targets[0].index);
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        const lowest = targets.reduce((a, b) =>
          b.el.getBoundingClientRect().top > a.el.getBoundingClientRect().top ? b : a,
        );
        return setActive(lowest.index);
      }

      // Otherwise: the last section whose top has passed the activation line.
      const line = window.innerHeight * ACTIVATION_LINE;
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

    // Coalesce scroll/resize bursts into one update per animation frame.
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  /** Highlight immediately on click, and hold it while the smooth scroll runs. */
  const select = (index: string) => {
    lockUntil.current = performance.now() + SCROLL_LOCK_MS;
    setActive(index);
  };

  return { active, select };
}
