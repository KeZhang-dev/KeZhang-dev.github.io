"use client";

import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { system } from "@/data/system";
import { EASE_IN_OUT } from "@/lib/motion";

/** Must match the 40-segment `seg-bar` utility in app/globals.css. */
const SEGMENTS = 40;
const STEPS = system.bootSteps;
/** Progress at which "ACCESS GRANTED" appears; steps are spread evenly before it. */
const GRANTED_AT = 0.86;
const MARKS = Array.from({ length: STEPS.length + 1 }, (_, i) => (i * GRANTED_AT) / STEPS.length);

interface BootScreenProps {
  onComplete: () => void;
}

export function BootScreen({ onComplete }: BootScreenProps) {
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const percentRef = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(1);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onComplete();
  }, [onComplete]);

  // Snap the fill to whole segments so the bar advances block by block. clip-path (not width)
  // keeps this off the layout thread.
  const fillClip = useTransform(progress, (v) => {
    const filled = Math.floor(v * SEGMENTS) / SEGMENTS;
    return `inset(0 ${((1 - filled) * 100).toFixed(2)}% 0 0)`;
  });

  useMotionValueEvent(progress, "change", (v) => {
    if (percentRef.current) percentRef.current.textContent = String(Math.round(v * 100));
    setShown(MARKS.filter((m) => v >= m).length);
  });

  // Run the progress animation; any key press or click skips straight to the reveal.
  useEffect(() => {
    let hold: number | undefined;
    const controls = animate(progress, 1, {
      duration: reduce ? 0.8 : system.bootDuration,
      ease: [0.35, 0.05, 0.25, 1],
      onComplete: () => {
        hold = window.setTimeout(finish, reduce ? 200 : 450);
      },
    });
    const skip = () => {
      controls.stop();
      finish();
    };
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      controls.stop();
      window.clearTimeout(hold);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [progress, reduce, finish]);

  const granted = shown > STEPS.length;
  const exitTransition = { duration: reduce ? 0.25 : 0.8, ease: EASE_IN_OUT };

  return (
    <motion.div
      className="boot-root fixed inset-0 z-[90]"
      aria-label={`${system.name} boot sequence`}
    >
      {/* Black panel: wipes away top -> bottom, following the scan line. */}
      <motion.div
        className="absolute inset-0 bg-[#030404]"
        style={{ clipPath: "inset(0% 0% 0% 0%)" }}
        exit={reduce ? { opacity: 0 } : { clipPath: "inset(100% 0% 0% 0%)" }}
        transition={exitTransition}
      >
        <div className="grid h-full place-items-center px-6">
          <div className="w-full max-w-[26rem] -translate-y-4 font-mono">
            <div className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[0.12em] text-fg">
              <span className="text-accent">&lt;/&gt;</span>
              <span>{system.name}</span>
            </div>
            <p className="t-label mt-2 text-muted">SYSTEM <span className="normal-case">{system.version}</span></p>

            <ol aria-live="polite" className="mt-8 min-h-[9.5rem] space-y-2 text-[13px]">
              {STEPS.slice(0, shown).map((step, i) => {
                const done = i < shown - 1;
                return (
                  <motion.li
                    key={step}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="flex items-center gap-3"
                  >
                    <span className="text-dim" aria-hidden="true">
                      &gt;
                    </span>
                    <span className={done ? "text-muted" : "text-fg"}>{step}</span>
                    <span
                      aria-hidden="true"
                      className={`t-label ml-auto text-[10px] text-accent/70 ${done ? "" : "invisible"}`}
                    >
                      OK
                    </span>
                  </motion.li>
                );
              })}
            </ol>

            <p
              className={`mt-5 text-[17px] font-semibold tracking-[0.16em] text-accent ${granted ? "" : "invisible"}`}
            >
              ACCESS GRANTED<span className="cursor">_</span>
            </p>

            <div className="mt-6">
              <div className="flex items-center gap-2.5 text-dim">
                <span aria-hidden="true">[</span>
                <div
                  className="relative h-2.5 flex-1"
                  role="progressbar"
                  aria-label="Loading"
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="seg-bar absolute inset-0 [--seg-color:var(--color-line-strong)]" />
                  <motion.div
                    className="seg-bar absolute inset-0 [--seg-color:var(--color-accent)]"
                    style={{ clipPath: fillClip }}
                  />
                </div>
                <span aria-hidden="true">]</span>
              </div>
              <p className="t-label mt-2.5 text-right tabular-nums text-accent">
                <span ref={percentRef}>0</span>%
              </p>
            </div>
          </div>
        </div>

        <p className="t-label absolute inset-x-0 bottom-6 text-center text-[10px] text-dim">
          [ PRESS ANY KEY TO SKIP ]
        </p>
      </motion.div>

      {/* Scan line: travels down the screen, revealing the profile behind it. Always rendered (so
          server and client markup match); it stays invisible under reduced motion. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 h-px bg-accent shadow-[0_0_10px_rgb(73_177_127/0.45)]"
        style={{ top: "0%", opacity: 0 }}
        exit={reduce ? { opacity: 0 } : { top: "100%", opacity: 1 }}
        transition={{ ...exitTransition, opacity: { duration: 0.05 } }}
      >
        <div className="absolute inset-x-0 bottom-full h-28 bg-gradient-to-t from-accent/10 to-transparent" />
      </motion.div>
    </motion.div>
  );
}
