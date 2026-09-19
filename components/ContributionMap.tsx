"use client";

import { useEffect, useRef } from "react";

const ROWS = 7;
const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const MAP_HEIGHT = ROWS * STEP - GAP;

const ACCENT = "73, 177, 127";
/** Fill opacity of the accent colour per intensity level 0–4 (0 = inactive cell only). */
const LEVEL_ALPHA = [0, 0.2, 0.4, 0.66, 0.95] as const;
const INACTIVE = "#101413";
const FRAME_MS = 1000 / 30;
/** Share of cells that pick a new target level each second (each cell on its own random timing). */
const CHANGE_RATE = 0.1;
/** Share of those changes that are a brief flare to full intensity that then relaxes back. */
const FLARE_SHARE = 0.08;
const FLARE_MS = [500, 1400] as const;
/** Time constant (s) of the fade between levels. */
const EASE_S = 0.32;
/** Under reduced motion the same effect runs at half the rate (it is gentle fading, not movement). */
const REDUCED_SPEED = 0.5;

function hash(a: number, b: number) {
  let h = Math.imul(a * 374761393 + b * 668265263 + 1274126177, 1103515245);
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

function valueNoise(x: number, seed: number) {
  const i = Math.floor(x);
  const t = smooth(x - i);
  return hash(i, seed) * (1 - t) + hash(i + 1, seed) * t;
}

/**
 * Sample activity pattern. Deterministic and anchored to the newest (rightmost) column so the
 * graph does not reshuffle on resize. Slow "busy weeks", quieter weekends, per-day variation.
 */
function baseLevel(k: number, row: number) {
  const season = 0.55 * valueNoise(k / 7, 3) + 0.45 * valueNoise(k / 2.5, 5);
  // Squared so quiet weeks are properly quiet and a few busy weeks stand out.
  const week = 0.1 + 1.44 * season * season;
  const day = row === 0 || row === ROWS - 1 ? 0.45 : 1;
  // Skewed per-day roll: many low values, few high ones.
  const v = week * day * Math.pow(hash(k, row + 11), 1.5) * 1.25;
  return v < 0.2 ? 0 : v < 0.38 ? 1 : v < 0.62 ? 2 : v < 0.9 ? 3 : 4;
}

const alphaFor = (level: number) => {
  const lo = Math.min(4, Math.max(0, Math.floor(level)));
  const hi = Math.min(4, lo + 1);
  return LEVEL_ALPHA[lo] + (LEVEL_ALPHA[hi] - LEVEL_ALPHA[lo]) * (level - lo);
};

/**
 * [ CONTRIBUTION_MAP ]: GitHub-style heatmap on one canvas. Static sample pattern; cells drift
 * between intensity levels at independent random times, with the occasional brief flare. Runs on
 * its own (no hover needed); pauses off-screen / in background tabs; half speed under reduced motion.
 */
export function ContributionMap() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cols = 0;
    let offsetX = 0;
    let base = new Uint8Array(0);
    let target = new Uint8Array(0);
    let current = new Float32Array(0);
    let hover = -1;
    let readout = "";
    let raf = 0;
    let last = 0;
    let acc = 0;
    let flares: { i: number; until: number }[] = [];
    let onScreen = true;

    const layout = () => {
      const width = wrap.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(MAP_HEIGHT * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.max(1, Math.floor((width + GAP) / STEP));
      offsetX = Math.floor((width - (cols * STEP - GAP)) / 2);
      base = new Uint8Array(cols * ROWS);
      for (let c = 0; c < cols; c++)
        for (let r = 0; r < ROWS; r++) base[c * ROWS + r] = baseLevel(cols - 1 - c, r);
      target = base.slice();
      flares = [];
      current = Float32Array.from(base);
      hover = -1;
      draw();
    };

    const setReadout = (text: string) => {
      if (text === readout || !readoutRef.current) return;
      readout = text;
      readoutRef.current.textContent = text;
    };

    function draw() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      for (let c = 0; c < cols; c++) {
        const x = offsetX + c * STEP;
        for (let r = 0; r < ROWS; r++) {
          const y = r * STEP;
          ctx!.fillStyle = INACTIVE;
          ctx!.fillRect(x, y, CELL, CELL);
          const level = current[c * ROWS + r];
          if (level > 0.02) {
            ctx!.fillStyle = `rgba(${ACCENT}, ${alphaFor(level).toFixed(3)})`;
            ctx!.fillRect(x, y, CELL, CELL);
          }
        }
      }
      if (hover >= 0) {
        const c = Math.floor(hover / ROWS);
        const r = hover % ROWS;
        ctx!.strokeStyle = `rgba(${ACCENT}, 0.9)`;
        ctx!.lineWidth = 1;
        ctx!.strokeRect(offsetX + c * STEP + 0.5, r * STEP + 0.5, CELL - 1, CELL - 1);
        setReadout(`ACTIVITY LEVEL ${Math.round(current[hover])} / 4`);
      } else {
        setReadout("SAMPLE_PATTERN");
      }
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      const dt = Math.min((now - (last || now)) / 1000, 0.1);
      last = now;

      // Random cells pick a new target near their own base level; the rest keep easing.
      acc += cols * ROWS * CHANGE_RATE * dt * (reduce ? REDUCED_SPEED : 1);
      for (; acc >= 1; acc -= 1) {
        const i = Math.floor(Math.random() * base.length);
        if (Math.random() < FLARE_SHARE) {
          target[i] = 4;
          flares.push({ i, until: now + FLARE_MS[0] + Math.random() * (FLARE_MS[1] - FLARE_MS[0]) });
        } else {
          let shift = Math.floor(Math.random() * 4) - 2; // -2..+1: dips deeper than it lifts
          // Dark cells rarely light up, otherwise the drift would fill the sparse map back in.
          if (base[i] === 0 && shift > 0 && Math.random() < 0.6) shift = 0;
          target[i] = Math.min(4, Math.max(0, base[i] + shift));
        }
      }
      // Flares relax back to the cell's base level once their time is up.
      flares = flares.filter((f) => {
        if (f.until > now) return true;
        target[f.i] = base[f.i];
        return false;
      });
      const k = 1 - Math.exp(-dt / EASE_S);
      for (let i = 0; i < current.length; i++) current[i] += (target[i] - current[i]) * k;
      draw();
    };

    const sync = () => {
      const run = onScreen && !document.hidden;
      if (run && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const c = Math.floor((e.clientX - rect.left - offsetX) / STEP);
      const r = Math.floor((e.clientY - rect.top) / STEP);
      const next = c >= 0 && c < cols && r >= 0 && r < ROWS ? c * ROWS + r : -1;
      if (next === hover) return;
      hover = next;
      if (!raf) draw();
    };
    const onLeave = () => {
      hover = -1;
      if (!raf) draw();
    };

    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(wrap);
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    visibility.observe(wrap);
    document.addEventListener("visibilitychange", sync);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    layout();
    sync();

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="border border-line bg-bg/40">
      <div className="flex h-9 items-center gap-3 border-b border-line px-3 sm:px-4">
        <h3 id="contribution-map" className="t-label whitespace-nowrap text-[10.5px]">
          <span className="text-dim">[</span> <span className="text-soft">CONTRIBUTION_MAP</span>{" "}
          <span className="text-dim">]</span>
        </h3>
        <span
          aria-hidden="true"
          className="h-1.5 min-w-0 flex-1 bg-[repeating-linear-gradient(90deg,var(--color-line-strong)_0,var(--color-line-strong)_1px,transparent_1px,transparent_6px)]"
        />
        <span
          ref={readoutRef}
          aria-hidden="true"
          className="t-label hidden whitespace-nowrap text-[9px] text-dim min-[420px]:inline"
        >
          SAMPLE_PATTERN
        </span>
      </div>

      <div className="p-3 sm:p-4">
        <div ref={wrapRef} className="w-full">
          <canvas
            ref={canvasRef}
            role="img"
            aria-labelledby="contribution-map"
            className="block w-full"
            style={{ height: MAP_HEIGHT }}
          />
        </div>
        <div
          aria-hidden="true"
          className="t-label mt-3 flex items-center justify-end gap-1.5 text-[9px] text-dim"
        >
          LESS
          {LEVEL_ALPHA.map((alpha, level) => (
            <span key={level} className="relative size-[11px] bg-[#101413]">
              <span className="absolute inset-0 bg-accent" style={{ opacity: alpha }} />
            </span>
          ))}
          MORE
        </div>
      </div>
    </div>
  );
}
