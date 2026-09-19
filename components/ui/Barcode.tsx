import { cn } from "@/lib/cn";

/**
 * Coordinate space is 2x the rendered size (256 units -> 128px), so one unit is half a pixel.
 * That lets bars go down to hairlines (0.5px) while the thickest stay a solid 3px.
 */
const WIDTH = 256;
const HEIGHT = 80;

/** Weighted pools: repeated values are more likely. Mostly hairline/thin, a few heavy bars. */
const BAR_WIDTHS = [1, 1, 1, 1, 1, 2, 2, 2, 3, 4, 6];
/** Mostly tight gaps, with occasional wider breaks. */
const GAPS = [1, 1, 1, 1, 1, 2, 2, 3, 5, 8];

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

function pick(pool: number[], next: () => number): number {
  return pool[Math.floor(next() * pool.length)];
}

function buildBars(seed: string) {
  const next = rng(hash(seed));
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  while (x < WIDTH) {
    const w = Math.min(pick(BAR_WIDTHS, next), WIDTH - x);
    bars.push({ x, w });
    x += w + pick(GAPS, next);
  }
  return bars;
}

interface BarcodeProps {
  /** Any string; the same seed always yields the same pattern. */
  seed?: string;
  /** Size it from outside; keep roughly 3:1, e.g. `h-10 w-32`. */
  className?: string;
}

/** Decorative identification barcode generated as SVG (no assets, no text). Purely visual. */
export function Barcode({ seed = "KE ZHANG", className }: BarcodeProps) {
  const bars = buildBars(seed);
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className={cn("block text-soft/80", className)}
      fill="currentColor"
    >
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y={0} width={b.w} height={HEIGHT} />
      ))}
    </svg>
  );
}
