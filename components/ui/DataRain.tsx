"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

const GLYPHS = "0123456789ABCDEF<>/{}[]=+*#%&$";
const FRAME_MS = 1000 / 30;
const FADE_OUT_MS = 800;
const ACCENT = "73, 177, 127";

/** Glyph size, trail length and fall speed. `compact` is for small cards. */
const VARIANTS = {
  portrait: { cellW: 13, cellH: 15, font: 10, minLen: 8, maxLen: 19, minSpeed: 4, maxSpeed: 11 },
  compact: { cellW: 9, cellH: 11, font: 8, minLen: 3, maxLen: 7, minSpeed: 2, maxSpeed: 5 },
} as const;

type RainVariant = keyof typeof VARIANTS;

interface Drop {
  head: number; // row position (fractional)
  speed: number; // rows per second
  length: number; // trail length in rows
}

const newDrop = (cfg: (typeof VARIANTS)[RainVariant], rows: number, initial = false): Drop => ({
  head: initial ? Math.random() * rows : -Math.random() * rows * 0.8,
  speed: cfg.minSpeed + Math.random() * (cfg.maxSpeed - cfg.minSpeed),
  length: cfg.minLen + Math.floor(Math.random() * (cfg.maxLen - cfg.minLen + 1)),
});

/**
 * Faint falling-glyph field drawn on one canvas (no per-glyph DOM).
 * It only runs while the pointer is over the nearest `[data-rain-host]` ancestor;
 * fading in/out is done with CSS opacity by the caller (`group-hover:*`).
 */
export function DataRain({
  className,
  variant = "portrait",
}: {
  className?: string;
  variant?: RainVariant;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const host = canvas?.closest<HTMLElement>("[data-rain-host]");
    if (!canvas || !ctx || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const monoFont =
      getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim() ||
      "ui-monospace, Consolas, monospace";

    const cfg = VARIANTS[variant];
    let cols = 0;
    let rows = 0;
    let drops: Drop[] = [];
    let raf = 0;
    let stopTimer = 0;
    let last = 0;
    let lastDraw = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${cfg.font}px ${monoFont}`;
      ctx.textBaseline = "top";
      cols = Math.ceil(rect.width / cfg.cellW);
      rows = Math.ceil(rect.height / cfg.cellH);
      drops = Array.from({ length: cols }, () => newDrop(cfg, rows, true));
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - lastDraw < FRAME_MS) return;
      const dt = Math.min((now - (last || now)) / 1000, 0.1);
      last = now;
      lastDraw = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const tick = Math.floor(now / 380);

      for (let c = 0; c < cols; c++) {
        const drop = drops[c];
        drop.head += drop.speed * dt;
        if (drop.head - drop.length > rows) drops[c] = newDrop(cfg, rows);

        const headRow = Math.floor(drop.head);
        for (let k = 0; k < drop.length; k++) {
          const row = headRow - k;
          if (row < 0 || row >= rows) continue;
          const fade = 1 - k / drop.length;
          ctx.fillStyle = `rgba(${ACCENT}, ${k === 0 ? 0.75 : 0.5 * fade * fade})`;
          // Glyphs are stable per cell and only occasionally change, like a scrolling readout.
          const g = GLYPHS[(c * 7 + row * 13 + (k % 4 === 0 ? tick * (c % 3) : 0)) % GLYPHS.length];
          ctx.fillText(g, c * cfg.cellW, row * cfg.cellH);
        }
      }
    };

    const start = () => {
      window.clearTimeout(stopTimer);
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(draw);
    };
    const stop = () => {
      window.clearTimeout(stopTimer);
      // Let the CSS fade-out finish before halting the loop.
      stopTimer = window.setTimeout(() => {
        cancelAnimationFrame(raf);
        raf = 0;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }, FADE_OUT_MS);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    host.addEventListener("pointerenter", start);
    host.addEventListener("pointerleave", stop);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(stopTimer);
      resizeObserver.disconnect();
      host.removeEventListener("pointerenter", start);
      host.removeEventListener("pointerleave", stop);
    };
  }, [variant]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("size-full", className)} />;
}
