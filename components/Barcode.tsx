import { cn } from "@/lib/cn";

const WIDTH = 96;
const HEIGHT = 40;

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Small deterministic PRNG (mulberry32) so the bars are identical on server and client. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildBars(seed: string) {
  const next = rng(hash(seed));
  const bars: { x: number; w: number; h: number }[] = [];
  let x = 0;
  let i = 0;
  while (x < WIDTH) {
    const w = Math.min(1 + Math.floor(next() * 3), WIDTH - x);
    const guard = i < 2 || x + w >= WIDTH - 3;
    // A few bars are shorter, like the segmented guard patterns on real codes.
    const h = guard || next() > 0.16 ? HEIGHT : HEIGHT - 7 - Math.floor(next() * 5);
    bars.push({ x, w, h });
    x += w + 1 + Math.floor(next() * 2);
    i++;
  }
  return bars;
}

interface BarcodeProps {
  /** Any string; the same seed always yields the same pattern. */
  seed?: string;
  /** Tiny caption printed under the bars. */
  caption?: string;
  className?: string;
}

/** Decorative barcode generated as SVG (no image assets). Purely visual. */
export function Barcode({ seed = "KE ZHANG", caption, className }: BarcodeProps) {
  const bars = buildBars(seed);
  return (
    <div aria-hidden="true" className={cn("flex flex-col gap-1.5", className)}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="h-10 w-full text-soft"
        fill="currentColor"
      >
        {bars.map((b) => (
          <rect key={b.x} x={b.x} y={0} width={b.w} height={b.h} />
        ))}
      </svg>
      {caption && (
        <span className="t-label text-[9px] leading-none tracking-[0.22em] text-dim">{caption}</span>
      )}
    </div>
  );
}
