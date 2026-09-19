/**
 * Procedural knowledge-graph layout for NODE_MAP. Pure and deterministic (seeded), so the
 * structure is designed rather than re-rolled on every page load.
 *
 * Nodes are scattered in a few irregular "lobes" (so the silhouette is never a sphere), joined
 * by nearest-neighbour edges plus some long-range links. The topology stays fixed; the renderer
 * only moves the nodes, so lines stretch and relax while the structure is preserved.
 */

export const LOBE_COUNT = 5;
const NODE_COUNT = 66;
const SKILL_COUNT = 10;
const NEIGHBOURS = 3;
const LONG_LINKS = 10;

export interface NetNode {
  /** Rest position, roughly unit scale. */
  x: number;
  y: number;
  z: number;
  lobe: number;
  /** Base draw radius in px (larger for well-connected nodes). */
  size: number;
  phase: number;
  /** Individual slow drift frequencies (rad/s). */
  w: [number, number, number];
}

export interface Network {
  nodes: NetNode[];
  edges: [number, number][];
  /** adjacency[i * nodeCount + j] === 1 when i and j share an edge. */
  adjacency: Uint8Array;
  /** Node index for each skill, in skill order. Spread evenly across the graph. */
  skillNodes: number[];
  /** Per lobe: 3 phases followed by 3 frequency multipliers. */
  lobeParams: number[][];
}

function mulberry32(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildNetwork(seed = 11): Network {
  const rand = mulberry32(seed);
  const gauss = () => {
    let u = 0;
    while (u === 0) u = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  };

  // Lobes: irregular clusters whose centres drift apart/together at render time.
  const lobes = Array.from({ length: LOBE_COUNT }, () => {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = 0.8 + 0.45 * rand();
    return {
      c: [r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)],
      spread: 0.2 + 0.12 * rand(),
    };
  });

  const nodes: NetNode[] = Array.from({ length: NODE_COUNT }, (_, i) => {
    const lobe = i % LOBE_COUNT;
    const { c, spread } = lobes[lobe];
    return {
      x: c[0] + gauss() * spread,
      y: c[1] + gauss() * spread,
      z: c[2] + gauss() * spread,
      lobe,
      size: 1,
      phase: rand() * Math.PI * 2,
      w: [0.35 + rand() * 0.3, 0.3 + rand() * 0.3, 0.25 + rand() * 0.3],
    };
  });

  // Centre on the centroid and scale so the 90th-percentile radius is 1.
  const n = nodes.length;
  const mean = nodes.reduce((m, p) => [m[0] + p.x / n, m[1] + p.y / n, m[2] + p.z / n], [0, 0, 0]);
  for (const p of nodes) {
    p.x -= mean[0];
    p.y -= mean[1];
    p.z -= mean[2];
  }
  const radii = nodes.map((p) => Math.hypot(p.x, p.y, p.z)).sort((a, b) => a - b);
  const scale = 1 / radii[Math.floor(n * 0.9)];
  for (const p of nodes) {
    p.x *= scale;
    p.y *= scale;
    p.z *= scale;
  }

  const dist = (a: number, b: number) =>
    Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y, nodes[a].z - nodes[b].z);

  // Edges: k nearest neighbours, joined into one component, plus a few long-range links.
  const edgeSet = new Set<number>();
  const edges: [number, number][] = [];
  const addEdge = (a: number, b: number) => {
    const key = Math.min(a, b) * n + Math.max(a, b);
    if (a === b || edgeSet.has(key)) return false;
    edgeSet.add(key);
    edges.push([Math.min(a, b), Math.max(a, b)]);
    return true;
  };

  for (let i = 0; i < n; i++) {
    const nearest = Array.from({ length: n }, (_, j) => j)
      .filter((j) => j !== i)
      .sort((a, b) => dist(i, a) - dist(i, b))
      .slice(0, NEIGHBOURS);
    for (const j of nearest) addEdge(i, j);
  }

  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  for (const [a, b] of edges) parent[find(a)] = find(b);
  for (;;) {
    let best: [number, number] | null = null;
    let bestD = Infinity;
    for (let a = 0; a < n; a++)
      for (let b = a + 1; b < n; b++) {
        if (find(a) === find(b)) continue;
        const d = dist(a, b);
        if (d < bestD) {
          bestD = d;
          best = [a, b];
        }
      }
    if (!best) break;
    addEdge(best[0], best[1]);
    parent[find(best[0])] = find(best[1]);
  }

  for (let added = 0, tries = 0; added < LONG_LINKS && tries < 600; tries++) {
    const a = Math.floor(rand() * n);
    const b = Math.floor(rand() * n);
    const d = dist(a, b);
    if (d > 0.8 && d < 1.3 && addEdge(a, b)) added++;
  }

  const adjacency = new Uint8Array(n * n);
  const degree = new Array<number>(n).fill(0);
  for (const [a, b] of edges) {
    adjacency[a * n + b] = adjacency[b * n + a] = 1;
    degree[a]++;
    degree[b]++;
  }
  nodes.forEach((p, i) => {
    p.size = 0.9 + Math.min(degree[i] - 2, 5) * 0.3 + rand() * 0.35;
  });

  // Skill nodes: farthest-point sampling so the ten are spread across the whole structure.
  const skillNodes = [degree.indexOf(Math.max(...degree))];
  while (skillNodes.length < SKILL_COUNT) {
    let best = -1;
    let bestMin = -1;
    for (let i = 0; i < n; i++) {
      if (skillNodes.includes(i)) continue;
      const minD = Math.min(...skillNodes.map((s) => dist(i, s)));
      if (minD > bestMin) {
        bestMin = minD;
        best = i;
      }
    }
    skillNodes.push(best);
  }

  const lobeParams = Array.from({ length: LOBE_COUNT }, () => [
    rand() * 6.28,
    rand() * 6.28,
    rand() * 6.28,
    0.9 + rand() * 0.4,
    0.9 + rand() * 0.4,
    0.9 + rand() * 0.4,
  ]);

  return { nodes, edges, adjacency, skillNodes, lobeParams };
}
