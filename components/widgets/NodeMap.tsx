"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { NodeInfoPanel } from "@/components/widgets/NodeInfoPanel";
import { softSkills } from "@/data/softSkills";
import { cn } from "@/lib/cn";
import { LOBE_COUNT, buildNetwork } from "@/lib/network";

const ACCENT = "73, 177, 127";
const TAU = Math.PI * 2;
/** Tiny "data packets" travelling along random edges. Cheap: one 1.2px rect each per frame. */
const PULSE_COUNT = 110;
/** Pointer hit radius (px) for skill nodes; larger for fingers. */
const HIT_RADIUS = 16;
const HIT_RADIUS_TOUCH = 24;

/**
 * The graph topology, built once at module load. It is seeded, so server and client agree and the
 * structure is identical on every visit; only the *positions* move (see `draw`).
 */
const network = buildNetwork();

interface PanelState {
  id: number;
  side: "left" | "right";
  vertical: "top" | "bottom";
}

interface NodeMapProps {
  className?: string;
}

/**
 * NODE_MAP: a slowly deforming knowledge graph drawn on one canvas (no per-node DOM).
 * Topology is fixed; node positions are driven by layered procedural motion (lobes drifting,
 * axis stretching, breathing, per-node orbits) so the silhouette never settles. Ten nodes are
 * interactive soft skills. They are always "live" (steady glow plus a slow, staggered sonar ping),
 * independent of the pointer; hover only adds a faint ring/edge accent (no size change) and click
 * opens a readout panel. The cursor gently turns the whole structure. Pauses off-screen / on hidden
 * tab; frozen morph under reduced motion.
 */
export function NodeMap({ className }: NodeMapProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelElRef = useRef<HTMLDivElement | null>(null);
  // The canvas loop runs outside React and reads these every frame, so they are refs, not state
  // (state would re-render the component 40 times a second):
  //  - screenRef: latest projected node positions (x, y pairs) + canvas size, shared with the click
  //    handler so it can place the info panel on the opposite side from the clicked node
  //  - activeRef / focusRef: index of the selected / keyboard-focused skill, mirrored from React state
  const screenRef = useRef({ scr: new Float32Array(network.nodes.length * 2), width: 0, height: 0 });
  const activeRef = useRef(-1);
  const focusRef = useRef(-1);
  const [panel, setPanel] = useState<PanelState | null>(null);

  /**
   * Open a skill, or close it if it is already open. The panel goes to the corner opposite the node
   * (left/right and top/bottom) so it never covers the node it describes.
   */
  const toggleSkill = useCallback((id: number) => {
    const { scr, width, height } = screenRef.current;
    const node = network.skillNodes[id];
    const side = scr[node * 2] < width / 2 ? "right" : "left";
    const vertical = scr[node * 2 + 1] < height / 2 ? "bottom" : "top";
    setPanel((prev) => (prev?.id === id ? null : { id, side, vertical }));
  }, []);
  const closePanel = useCallback(() => setPanel(null), []);

  useEffect(() => {
    activeRef.current = panel ? panel.id : -1;
  }, [panel]);

  // Dismiss: Escape, or a pointer press anywhere outside the visualization.
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [panel]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { nodes, edges, skillNodes, lobeParams } = network;
    const N = nodes.length;
    const scr = screenRef.current.scr;
    const skillOf = new Int8Array(N).fill(-1);
    skillNodes.forEach((node, k) => (skillOf[node] = k));

    // Per-node state is kept in typed arrays and eased toward its target each frame (0..1), so
    // highlights fade in/out smoothly instead of snapping.
    const depth = new Float32Array(N);
    const hover = new Float32Array(N); // eased hover highlight (ring/edge accent only, never size)
    const active = new Float32Array(N); // eased "selected"
    const order = Array.from({ length: N }, (_, i) => i);
    const lobeShift = new Float32Array(LOBE_COUNT * 3);
    const pulses = Array.from({ length: PULSE_COUNT }, () => ({
      e: Math.floor(Math.random() * edges.length),
      s: Math.random(),
      v: (0.04 + Math.random() * 0.08) * (Math.random() < 0.5 ? -1 : 1),
      a: 0.25 + Math.random() * 0.35,
    }));

    const pointer = { x: 0, y: 0, nx: 0, ny: 0, sx: 0, sy: 0, presence: 0, target: 0, touch: false };
    let hoverNode = -1;
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    const minFrame = reduceMotion ? 1000 / 15 : 1000 / 40;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      screenRef.current.width = width;
      screenRef.current.height = height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now() / 1000, 0);
    };

    /** Nearest skill node to (x, y) within `radius` px, or -1. Only the ten skill nodes are interactive. */
    const hit = (x: number, y: number, radius: number) => {
      let best = -1;
      let bestD = radius * radius;
      for (const node of skillNodes) {
        const dx = scr[node * 2] - x;
        const dy = scr[node * 2 + 1] - y;
        const d = dx * dx + dy * dy;
        if (d < bestD) {
          bestD = d;
          best = node;
        }
      }
      return best;
    };

    const draw = (now: number, dt: number) => {
      const t = reduceMotion ? 14 : now;
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) * 0.34;
      const xs = Math.min(1.7, Math.max(1, (width / height) * 0.85));
      const reach = Math.min(width, height) * 0.46;

      // Pointer smoothing. Presence fades the cursor influence in and out.
      pointer.presence += (pointer.target - pointer.presence) * Math.min(1, dt * 3);
      pointer.sx += (pointer.nx - pointer.sx) * Math.min(1, dt * 2.5);
      pointer.sy += (pointer.ny - pointer.sy) * Math.min(1, dt * 2.5);

      // Global, slow, incommensurate motion.
      const yaw = t * 0.05 + 0.5 * Math.sin(t * 0.04) + pointer.sx * 0.32 * pointer.presence;
      const pitch = 0.3 + 0.2 * Math.sin(t * 0.06 + 1) - pointer.sy * 0.2 * pointer.presence;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const a = t * 0.21;
      const b = t * 0.17;
      const c = t * 0.13;
      const breathe = 0.86 + 0.16 * Math.sin(t * 0.4) + 0.06 * Math.sin(t * 0.17 + 2);
      const stretchX = (1 + 0.25 * Math.sin(t * 0.17)) * breathe;
      const stretchY = (1 + 0.22 * Math.sin(t * 0.21 + 1.9)) * breathe;
      const stretchZ = (1 + 0.25 * Math.sin(t * 0.15 + 3.3)) * breathe;
      for (let k = 0; k < LOBE_COUNT; k++) {
        const p = lobeParams[k];
        lobeShift[k * 3] = 0.18 * Math.sin(t * 0.13 * p[3] + p[0]);
        lobeShift[k * 3 + 1] = 0.18 * Math.sin(t * 0.11 * p[4] + p[1]);
        lobeShift[k * 3 + 2] = 0.18 * Math.sin(t * 0.15 * p[5] + p[2]);
      }

      // Per-node position = rest position + lobe drift + two layers of smooth 3D displacement +
      // a small personal orbit, then a global stretch. Every frequency is different, so the
      // combined motion practically never repeats. Then: rotate (yaw/pitch, nudged by the cursor),
      // apply weak perspective, and project to the screen.
      for (let i = 0; i < N; i++) {
        const n = nodes[i];
        const L = n.lobe * 3;
        let x = n.x + lobeShift[L];
        let y = n.y + lobeShift[L + 1];
        let z = n.z + lobeShift[L + 2];
        x +=
          0.2 * Math.sin(1.6 * n.y + 1.1 * n.z + a) +
          0.1 * Math.sin(2.7 * n.z + 2.2 * n.y - b) +
          0.045 * Math.sin(t * n.w[0] + n.phase);
        y +=
          0.2 * Math.sin(1.4 * n.z + 1.3 * n.x + b + 1.7) +
          0.1 * Math.sin(2.9 * n.x - 2.3 * n.z + c) +
          0.045 * Math.sin(t * n.w[1] + n.phase * 1.3);
        z +=
          0.2 * Math.sin(1.5 * n.x + 1.2 * n.y + c + 3.1) +
          0.1 * Math.sin(2.5 * n.y - 2.1 * n.x - a) +
          0.045 * Math.sin(t * n.w[2] + n.phase * 0.7);
        x *= stretchX;
        y *= stretchY;
        z *= stretchZ;

        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        const y2 = y * cosP - z1 * sinP;
        const z2 = y * sinP + z1 * cosP;
        const persp = 1 / (1 - z2 * 0.22);

        // Soft-compress far outliers so the structure always stays inside the frame.
        let dx = x1 * R * xs * persp;
        let dy = y2 * R * 1.2 * persp;
        const d = Math.hypot(dx / xs, dy);
        if (d > 0) {
          const k = (reach * Math.tanh(d / reach)) / d;
          dx *= k;
          dy *= k;
        }
        scr[i * 2] = cx + dx;
        scr[i * 2 + 1] = cy + dy;
        depth[i] = Math.min(1, Math.max(0, (z2 + 1.5) / 3));
      }

      // Hover / focus / selection easing. Keyboard focus on a hidden skill button counts as hover.
      const hoverTarget =
        hoverNode >= 0 ? hoverNode : focusRef.current >= 0 ? skillNodes[focusRef.current] : -1;
      const activeNode = activeRef.current >= 0 ? skillNodes[activeRef.current] : -1;
      const ease = Math.min(1, dt * 9);
      for (let i = 0; i < N; i++) {
        hover[i] += ((i === hoverTarget ? 1 : 0) - hover[i]) * ease;
        active[i] += ((i === activeNode ? 1 : 0) - active[i]) * Math.min(1, dt * 6);
      }

      // Nodes near the cursor drift a few pixels toward it; edges follow, so the structure holds.
      if (pointer.presence > 0.01) {
        for (let i = 0; i < N; i++) {
          const dx = pointer.x - scr[i * 2];
          const dy = pointer.y - scr[i * 2 + 1];
          const d = Math.hypot(dx, dy);
          if (d > 90 || d < 1) continue;
          const f = (1 - d / 90) ** 2 * 5 * pointer.presence;
          scr[i * 2] += (dx / d) * f;
          scr[i * 2 + 1] += (dy / d) * f;
        }
      }

      // Connections. Alpha falls off with depth and length so distant/stretched links recede.
      const maxLen = R * 1.7;
      ctx.strokeStyle = `rgb(${ACCENT})`;
      for (const [ea, eb] of edges) {
        const ax = scr[ea * 2];
        const ay = scr[ea * 2 + 1];
        const bx = scr[eb * 2];
        const by = scr[eb * 2 + 1];
        const len = Math.hypot(bx - ax, by - ay);
        const avgDepth = (depth[ea] + depth[eb]) / 2;
        // Edges touching a skill node are always slightly lit; hover only adds a little on top.
        const hl = Math.max(
          skillOf[ea] >= 0 || skillOf[eb] >= 0 ? 0.35 : 0,
          0.6 * hover[ea],
          0.6 * hover[eb],
          active[ea] * 0.75,
          active[eb] * 0.75,
        );
        const alpha = (0.07 + avgDepth * 0.22) * (1 - Math.min(1, len / maxLen) * 0.65) * (1 + hl * 2.4);
        ctx.globalAlpha = Math.min(0.85, alpha);
        ctx.lineWidth = 0.6 + 0.6 * hl;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }

      // Data packets drifting along the connections.
      ctx.fillStyle = `rgb(${ACCENT})`;
      for (const p of pulses) {
        if (!reduceMotion) {
          p.s += p.v * dt;
          if (p.s > 1) p.s = 0;
          else if (p.s < 0) p.s = 1;
        }
        const [ea, eb] = edges[p.e];
        const x = scr[ea * 2] + (scr[eb * 2] - scr[ea * 2]) * p.s;
        const y = scr[ea * 2 + 1] + (scr[eb * 2 + 1] - scr[ea * 2 + 1]) * p.s;
        ctx.globalAlpha = p.a * (0.3 + 0.7 * ((depth[ea] + depth[eb]) / 2));
        ctx.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
      }

      // Nodes, far to near.
      order.sort((i, j) => depth[i] - depth[j]);
      ctx.lineWidth = 1;
      for (const i of order) {
        const skill = skillOf[i];
        const x = scr[i * 2];
        const y = scr[i * 2 + 1];
        const d = depth[i];
        const h = hover[i];

        if (skill < 0) {
          ctx.globalAlpha = 0.18 + 0.6 * d;
          ctx.beginPath();
          ctx.arc(x, y, nodes[i].size * (0.65 + 0.6 * d), 0, TAU);
          ctx.fill();
          continue;
        }

        // Skill nodes: fixed size, always lit. Hover never changes the radius.
        const r = 2.8 + 0.6 * active[i];
        const glow = 0.5 + 0.5 * Math.sin(t * 0.8 + skill * 2.1);
        ctx.globalAlpha = 0.09 + 0.07 * glow + 0.06 * h;
        ctx.beginPath();
        ctx.arc(x, y, r + 8, 0, TAU);
        ctx.fill();

        ctx.globalAlpha = 0.85 + 0.15 * d;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();

        // Steady ring plus a slow sonar ping; each node runs on its own phase.
        ctx.globalAlpha = 0.3 + 0.1 * glow + 0.3 * h + 0.35 * active[i];
        ctx.beginPath();
        ctx.arc(x, y, r + 3.5, 0, TAU);
        ctx.stroke();
        const ping = (t * 0.36 + skill * 0.37) % 1;
        ctx.globalAlpha = 0.34 * (1 - ping) ** 1.6;
        ctx.beginPath();
        ctx.arc(x, y, r + 4 + 10 * ping, 0, TAU);
        ctx.stroke();
        if (active[i] > 0.02) {
          ctx.globalAlpha = 0.85 * active[i];
          ctx.strokeRect(x - 7.5, y - 7.5, 15, 15);
        }
      }

      // Leader line from the selected node to its panel.
      const panelEl = panelElRef.current;
      if (activeNode >= 0 && panelEl && active[activeNode] > 0.02) {
        const left = panelEl.offsetLeft;
        const ax = left < width / 2 ? left + 18 : left + panelEl.offsetWidth - 18;
        // Anchor on the panel edge that faces the node (top edge for a bottom panel, and vice versa).
        const ay = panelEl.offsetTop < height / 2 ? panelEl.offsetTop + panelEl.offsetHeight : panelEl.offsetTop;
        ctx.globalAlpha = 0.5 * active[activeNode];
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(scr[activeNode * 2], scr[activeNode * 2 + 1]);
        ctx.lineTo(ax, ay);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillRect(ax - 1.5, ay - 1.5, 3, 3);
      }
      ctx.globalAlpha = 1;
    };

    // Frame loop: throttled to `minFrame`, with dt clamped so a background-tab pause cannot cause a
    // huge jump when it resumes.
    const frame = (time: number) => {
      raf = requestAnimationFrame(frame);
      if (time - last < minFrame) return;
      const dt = Math.min((time - (last || time)) / 1000, 0.1);
      last = time;
      draw(time / 1000, dt);
    };
    const start = () => {
      if (raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const local = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top] as const;
    };
    const isTouch = (e: MouseEvent) => "pointerType" in e && (e as PointerEvent).pointerType === "touch";
    const onMove = (e: PointerEvent) => {
      const [x, y] = local(e);
      pointer.x = x;
      pointer.y = y;
      pointer.nx = (x / width - 0.5) * 2;
      pointer.ny = (y / height - 0.5) * 2;
      pointer.target = 1;
      hoverNode = isTouch(e) ? -1 : hit(x, y, HIT_RADIUS);
      canvas.style.cursor = hoverNode >= 0 ? "pointer" : "default";
    };
    const onLeave = () => {
      pointer.target = 0;
      pointer.nx = 0;
      pointer.ny = 0;
      hoverNode = -1;
      canvas.style.cursor = "default";
    };
    const onClick = (e: MouseEvent) => {
      const [x, y] = local(e);
      const node = hit(x, y, isTouch(e) ? HIT_RADIUS_TOUCH : HIT_RADIUS);
      if (node >= 0) toggleSkill(skillOf[node]);
      else closePanel();
    };

    // Pause the loop whenever the canvas is off-screen or the tab is hidden.
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    const onVisibility = () => (document.hidden ? stop() : start());
    const resizeObserver = new ResizeObserver(resize);

    visibility.observe(wrap);
    resizeObserver.observe(wrap);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);
    resize();
    start();

    return () => {
      stop();
      visibility.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
    };
  }, [toggleSkill, closePanel]);

  const activeSkill = panel ? softSkills[panel.id] : null;

  return (
    <div ref={wrapRef} className={cn("dot-grid relative overflow-hidden", className)}>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full touch-pan-y" />

      {/* The canvas is decorative (aria-hidden). These visually hidden buttons give keyboard and
          screen-reader users the same ten skills; focusing one highlights its node. */}
      <div role="group" aria-label="Soft skills" className="sr-only">
        {softSkills.map((skill, i) => (
          <button
            key={skill.id}
            type="button"
            aria-expanded={panel?.id === i}
            onFocus={() => (focusRef.current = i)}
            onBlur={() => (focusRef.current = -1)}
            onClick={() => toggleSkill(i)}
          >
            {skill.name}
          </button>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="t-label pointer-events-none absolute inset-x-4 top-3.5 flex justify-between text-[9px] text-dim"
      >
        <span>NODE_MAP</span>
        <span className={activeSkill ? "text-accent/80" : undefined}>
          {activeSkill ? `SKILL_${activeSkill.id} ACTIVE` : "SELECT A NODE"}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="t-label pointer-events-none absolute inset-x-4 bottom-3.5 flex justify-between text-[9px] text-dim"
      >
        <span>
          NODES {network.nodes.length} · LINKS {network.edges.length}
        </span>
        <span className="text-accent/70">BACKEND · AI</span>
      </div>

      <AnimatePresence mode="wait">
        {panel && activeSkill && (
          <NodeInfoPanel
            key={activeSkill.id}
            ref={panelElRef}
            skill={activeSkill}
            side={panel.side}
            vertical={panel.vertical}
            onClose={closePanel}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
