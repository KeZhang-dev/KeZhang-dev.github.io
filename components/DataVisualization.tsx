"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

const POINTS = 780;
const NODE_EVERY = 36;
const TILT = 0.38;
const LINK_DISTANCE = 0.95;
const ACCENT = "73, 177, 127";
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

interface Point {
  x: number;
  y: number;
  z: number;
  node: boolean;
}

function buildSphere(): Point[] {
  return Array.from({ length: POINTS }, (_, i) => {
    const y = 1 - (i / (POINTS - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = i * GOLDEN_ANGLE;
    return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, node: i % NODE_EVERY === 0 };
  });
}

interface DataVisualizationProps {
  className?: string;
}

/**
 * Decorative point-cloud globe with a sparse node network — "data / system / AI node".
 * Canvas 2D, ~780 points. Pauses when off-screen or the tab is hidden, and renders a single
 * static frame under `prefers-reduced-motion`.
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
    const sphere = buildSphere();
    const nodeIdx = sphere.flatMap((p, i) => (p.node ? [i] : []));
    const projected = new Float32Array(POINTS * 3); // sx, sy, depth
    const sinTilt = Math.sin(TILT);
    const cosTilt = Math.cos(TILT);

    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.36;
      const angle = reduceMotion ? 0.9 : time * 0.00007;
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);

      // Orbit rings (faint).
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${ACCENT}, 0.12)`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.32, radius * 1.32 * 0.32, -0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.12, radius * 1.12 * 0.18, 0.4, 0, Math.PI * 2);
      ctx.stroke();

      // Rotate (Y axis, then fixed tilt on X) and project.
      for (let i = 0; i < POINTS; i++) {
        const p = sphere[i];
        const x1 = p.x * cosA + p.z * sinA;
        const z1 = -p.x * sinA + p.z * cosA;
        const y2 = p.y * cosTilt - z1 * sinTilt;
        const z2 = p.y * sinTilt + z1 * cosTilt;
        const persp = 1 / (1.9 - z2 * 0.5);
        projected[i * 3] = cx + x1 * radius * persp * 1.9;
        projected[i * 3 + 1] = cy + y2 * radius * persp * 1.9;
        projected[i * 3 + 2] = z2;
      }

      // Points: nearer = brighter and slightly larger.
      ctx.fillStyle = `rgb(${ACCENT})`;
      for (let i = 0; i < POINTS; i++) {
        if (sphere[i].node) continue;
        const depth = (projected[i * 3 + 2] + 1) / 2;
        ctx.globalAlpha = 0.08 + depth * 0.62;
        const s = depth > 0.62 ? 1.6 : 1.1;
        ctx.fillRect(projected[i * 3], projected[i * 3 + 1], s, s);
      }

      // Node network: links between nearby nodes.
      ctx.lineWidth = 0.75;
      for (let a = 0; a < nodeIdx.length; a++) {
        for (let b = a + 1; b < nodeIdx.length; b++) {
          const pa = sphere[nodeIdx[a]];
          const pb = sphere[nodeIdx[b]];
          const d = Math.hypot(pa.x - pb.x, pa.y - pb.y, pa.z - pb.z);
          if (d > LINK_DISTANCE) continue;
          const depth = (projected[nodeIdx[a] * 3 + 2] + projected[nodeIdx[b] * 3 + 2]) / 2;
          if (depth < -0.15) continue;
          ctx.globalAlpha = (0.1 + (depth + 0.15) * 0.4) * (1 - d / LINK_DISTANCE + 0.25);
          ctx.strokeStyle = `rgb(${ACCENT})`;
          ctx.beginPath();
          ctx.moveTo(projected[nodeIdx[a] * 3], projected[nodeIdx[a] * 3 + 1]);
          ctx.lineTo(projected[nodeIdx[b] * 3], projected[nodeIdx[b] * 3 + 1]);
          ctx.stroke();
        }
      }

      // Nodes, plus a bracket that hops between the ones facing the viewer.
      const active = nodeIdx[Math.floor(time / 1400) % nodeIdx.length];
      for (const i of nodeIdx) {
        const depth = (projected[i * 3 + 2] + 1) / 2;
        if (depth < 0.3) continue;
        const x = projected[i * 3];
        const y = projected[i * 3 + 1];
        ctx.globalAlpha = 0.35 + depth * 0.65;
        ctx.fillStyle = `rgb(${ACCENT})`;
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        if (i === active && !reduceMotion) {
          ctx.globalAlpha = 0.8;
          ctx.strokeStyle = `rgb(${ACCENT})`;
          ctx.strokeRect(x - 5.5, y - 5.5, 11, 11);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      draw(time);
      raf = requestAnimationFrame(loop);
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
        <span className="text-accent/70">
          BACKEND · AI
        </span>
      </div>
    </div>
  );
}
