import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

/** Characters swapped into decoy strings to make the corruption look like a bad terminal read. */
const NOISE = "#@%&/\\<>01_=+*";
const TICK_MS = 55;
/** Touch has no hover-leave, so a tap plays a short burst instead of running until the next tap. */
const TOUCH_BURST_MS = 1200;

/** Pick a decoy different from the previous one, and now and then corrupt a few of its characters. */
function nextDecoy(previous: string, decoys: readonly string[]) {
  let next = previous;
  while (next === previous) next = decoys[Math.floor(Math.random() * decoys.length)];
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

/**
 * Hover "glitch": while the pointer is over the element, `text` rapidly cycles through `decoys`;
 * on leave it snaps straight back to `realText`. Purely visual: the real value is never changed
 * (render it separately for screen readers).
 *
 * Skipped entirely under `prefers-reduced-motion`, since fast-changing text is a flashing hazard.
 */
export function useTextGlitch(realText: string, decoys: readonly string[]) {
  const [text, setText] = useState(realText);
  const [active, setActive] = useState(false);
  const interval = useRef(0);
  const stopTimer = useRef(0);

  const stop = useCallback(() => {
    window.clearInterval(interval.current);
    window.clearTimeout(stopTimer.current);
    interval.current = 0;
    setActive(false);
    setText(realText);
  }, [realText]);

  const start = useCallback(
    (event: PointerEvent) => {
      if (interval.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setActive(true);
      interval.current = window.setInterval(() => setText((t) => nextDecoy(t, decoys)), TICK_MS);
      if (event.pointerType === "touch") stopTimer.current = window.setTimeout(stop, TOUCH_BURST_MS);
    },
    [decoys, stop],
  );

  useEffect(
    () => () => {
      window.clearInterval(interval.current);
      window.clearTimeout(stopTimer.current);
    },
    [],
  );

  return {
    text,
    active,
    handlers: { onPointerEnter: start, onPointerLeave: stop, onPointerCancel: stop },
  };
}
