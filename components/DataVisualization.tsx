"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

const POINTS = 900;
const NODE_EVERY = 30;
const LINK_DISTANCE = 1.0;
const MIN_FRAME_MS = 1000 / 40;
const ACCENT = "73, 177, 127";
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

interface Seed {
  ux: number;
  uy: number;
  uz: number;
  /** 0..1, how readily this point drifts out as loose "dust". */
  dust: number;
  phase: number;
  node: boolean;
}

function buildSeeds(): Seed[] {
  return Array.from({ length: POINTS }, (_, i) => {
    const uy = 1 - (i / (POINTS - 1)) * 2;
    const r = Math.sqrt(1 - uy * uy);
    const theta = i * GOLDEN_ANGLE;
    return {
      ux: Math.cos(theta) * r,
      uy,
      uz: Math.sin(theta) * r,
      dust: Math.random() < 0.28 ? 0.3 + Math.random() * 0.7 : 0,
      phase: Math.random() * Math.PI * 2,
      node: i % NODE_EVERY === 0,
    };
  });
}

interface DataVisualizationProps {
  className?: string;
}

/**
 * Decorative "living" point cloud. A unit-sphere point set is continuously deformed by
 * layered, incommensurate low-frequency waves — so it breathes, dents, stretches and never
 * settles on the same shape twice — while a sparse node network links and unlinks as the
 * shape changes. Canvas 2D; pauses off-screen / when the tab is hidden; a single static
 * frame under `prefers-reduced-motion`.
 */
export function DataVisualization({ className }: DataVisualizationProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seeds = buildSeeds();
    const nodeIdx = seeds.flatMap((p, i) => (p.node ? [i] : []));
    // Per point after rotation: x, y, z (3D, for link distances) and screen x, y.
    const pos = new Float32Array(POINTS * 3);
    const scr = new Float32Array(POINTS * 2);

    let width = 0;
    let height = 0;
    let raf = 0;
    let lastFrame = 0;
    let visible = true;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(reduceMotion ? 14 : performance.now() / 1000);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.34;

      // Slow global motion: rotation, tilt wobble, and axis stretching.
      const angle = t * 0.06 + 0.45 * Math.sin(t * 0.05);
      const tilt = 0.4 + 0.25 * Math.sin(t * 0.07 + 1);
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);
      const sinT = Math.sin(tilt);
      const cosT = Math.cos(tilt);
      const sx = 1 + 0.28 * Math.sin(t * 0.19);
      const sy = 1 + 0.25 * Math.sin(t * 0.23 + 2);
      const sz = 1 + 0.3 * Math.sin(t * 0.17 + 4);

      // Incommensurate drift phases, so the combined shape does not repeat.
      const a = t * 0.21;
      const b = t * 0.17;
      const c = t * 0.13;
      const d = t * 0.09;
      const breathe = 0.78 + 0.2 * Math.sin(t * 0.55) + 0.08 * Math.sin(t * 0.23 + 1);
      const dustWave = t * 0.3;
      const densityWave = t * 0.35;

      for (let i = 0; i < POINTS; i++) {
        const p = seeds[i];
        const n =
          0.55 * Math.sin(1.9 * p.ux + 1.3 * p.uy + a + 0.5) +
          0.4 * Math.sin(2.3 * p.uy - 1.7 * p.uz + b * 1.3 + 2) +
          0.3 * Math.sin(3.1 * p.uz + 1.1 * p.ux - c * 1.7 + 4) +
          0.18 * Math.sin(5.2 * p.ux * p.uz + 4.1 * p.uy + d * 2.3);
        let r = breathe + 0.3 * n;
        if (p.dust > 0) r += p.dust * (0.5 + 0.5 * Math.sin(dustWave + p.phase)) * 0.55;
        r = Math.max(r, 0.25);

        const x0 = p.ux * r * sx;
        const y0 = p.uy * r * sy;
        const z0 = p.uz * r * sz;
        const x1 = x0 * cosA + z0 * sinA;
        const z1 = -x0 * sinA + z0 * cosA;
        const y2 = y0 * cosT - z1 * sinT;
        const z2 = y0 * sinT + z1 * cosT;

        pos[i * 3] = x1;
        pos[i * 3 + 1] = y2;
        pos[i * 3 + 2] = z2;
        const persp = 1 / (2.6 - z2 * 0.55);
        scr[i * 2] = cx + x1 * radius * persp * 2.6;
        scr[i * 2 + 1] = cy + y2 * radius * persp * 2.6;
      }

      // Faint scan plane drifting through the cloud, lighting nearby points.
      const planeY = cy + Math.sin(t * 0.45) * radius * 1.15;
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = `rgb(${ACCENT})`;
      ctx.fillRect(0, planeY, width, 1);

      // Points. Depth sets brightness; a travelling wave thins/thickens regions (density).
      ctx.fillStyle = `rgb(${ACCENT})`;
      for (let i = 0; i < POINTS; i++) {
        const p = seeds[i];
        if (p.node) continue;
        const depth = Math.max(0, Math.min(1, (pos[i * 3 + 2] + 1.6) / 3.2));
        const density = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(densityWave + p.phase * 0.6 + p.uy * 3));
        const y = scr[i * 2 + 1];
        const scanBoost = Math.abs(y - planeY) < 9 ? 0.35 : 0;
        ctx.globalAlpha = Math.min(0.95, (0.1 + depth * 0.6) * density + scanBoost);
        const s = depth > 0.6 ? 1.6 : 1.1;
        ctx.fillRect(scr[i * 2], y, s, s);
      }

      // Node network: links exist only while two nodes are close in the current shape.
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = `rgb(${ACCENT})`;
      for (let m = 0; m < nodeIdx.length; m++) {
        const ia = nodeIdx[m];
        for (let n2 = m + 1; n2 < nodeIdx.length; n2++) {
          const ib = nodeIdx[n2];
          const dist = Math.hypot(
            pos[ia * 3] - pos[ib * 3],
            pos[ia * 3 + 1] - pos[ib * 3 + 1],
            pos[ia * 3 + 2] - pos[ib * 3 + 2],
          );
          if (dist > LINK_DISTANCE) continue;
          const depth = (pos[ia * 3 + 2] + pos[ib * 3 + 2]) / 2;
          ctx.globalAlpha = Math.max(0, (0.6 - (dist / LINK_DISTANCE) * 0.5) * (0.6 + depth * 0.3));
          ctx.beginPath();
          ctx.moveTo(scr[ia * 2], scr[ia * 2 + 1]);
          ctx.lineTo(scr[ib * 2], scr[ib * 2 + 1]);
          ctx.stroke();
        }
      }

      // Nodes, plus a bracket that hops between them.
      const active = nodeIdx[Math.floor(t / 1.5) % nodeIdx.length];
      for (const i of nodeIdx) {
        const depth = Math.max(0, Math.min(1, (pos[i * 3 + 2] + 1.6) / 3.2));
        ctx.globalAlpha = 0.3 + depth * 0.7;
        ctx.fillStyle = `rgb(${ACCENT})`;
        ctx.fillRect(scr[i * 2] - 1.5, scr[i * 2 + 1] - 1.5, 3, 3);
        if (i === active && !reduceMotion) {
          ctx.globalAlpha = 0.8;
          ctx.strokeRect(scr[i * 2] - 5.5, scr[i * 2 + 1] - 5.5, 11, 11);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - lastFrame < MIN_FRAME_MS) return;
      lastFrame = now;
      draw(now / 1000);
    };
    const start = () => {
      if (reduceMotion || raf || !visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    const onVisibility = () => (document.hidden ? stop() : start());
    const resizeObserver = new ResizeObserver(resize);

    observer.observe(wrap);
    resizeObserver.observe(wrap);
    document.addEventListener("visibilitychange", onVisibility);
    resize();
    start();

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={cn("dot-grid relative overflow-hidden", className)}
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      <div className="t-label pointer-events-none absolute inset-x-4 top-3.5 flex justify-between text-[9px] text-dim">
        <span>NODE_MAP</span>
        <span>KZ_NODE</span>
      </div>
      <div className="t-label pointer-events-none absolute inset-x-4 bottom-3.5 flex justify-between text-[9px] text-dim">
        <span>PTS {POINTS}</span>
        <span className="text-accent/70">BACKEND · AI</span>
      </div>
    </div>
  );
}
