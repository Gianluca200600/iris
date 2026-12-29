import { oklabToHex, rgbToOklab, Triple } from './oklab';

export interface Cluster {
  center: Triple; // OKLab
  weight: number; // share of the total weight, in (0, 1]
}

export interface DominantColor {
  hex: string;
  weight: number;
}

export interface PaletteOptions {
  k?: number; // clusters searched before merging
  maxColors?: number;
  mergeDistance?: number; // closer clusters count as one color (ΔE in OKLab)
  minWeight?: number; // smaller clusters are discarded
}

function squared(p: Triple, q: Triple): number {
  return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
}

// Seeded generator (mulberry32): the same photo always gives the same colors
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Index drawn with probability proportional to its score
function draw(scores: number[], next: () => number): number {
  let target = next() * scores.reduce((sum, s) => sum + s, 0);
  const index = scores.findIndex((s) => (target -= s) < 0);
  return index === -1 ? scores.length - 1 : index;
}

// k-means++ initialization: new centers tend to be far from the chosen ones
function seed(points: Triple[], weights: number[], k: number): Triple[] {
  const next = random(1);
  const centers = [points[draw(weights, next)]];
  const nearest = points.map((p) => squared(p, centers[0]));
  while (centers.length < k) {
    const scores = nearest.map((d, i) => d * weights[i]);
    if (scores.every((s) => s === 0)) break; // fewer than k different colors
    const center = points[draw(scores, next)];
    centers.push(center);
    points.forEach((p, i) => (nearest[i] = Math.min(nearest[i], squared(p, center))));
  }
  return centers;
}

// Weighted k-means (Lloyd's algorithm)
export function kmeans(points: Triple[], weights: number[], k: number, maxIterations = 30): Cluster[] {
  if (points.length === 0) return [];
  let centers = seed(points, weights, k);
  const assignment = new Array<number>(points.length).fill(-1);
  let mass: number[] = [];

  for (let iteration = 0; iteration < maxIterations; iteration++) {
    let changed = false;
    const sums = centers.map(() => [0, 0, 0]);
    mass = centers.map(() => 0);

    points.forEach((p, i) => {
      let best = 0;
      for (let c = 1; c < centers.length; c++) {
        if (squared(p, centers[c]) < squared(p, centers[best])) best = c;
      }
      changed ||= assignment[i] !== best;
      assignment[i] = best;
      mass[best] += weights[i];
      for (let d = 0; d < 3; d++) sums[best][d] += weights[i] * p[d];
    });
    centers = centers.map((old, c) =>
      mass[c] > 0 ? (sums[c].map((s) => s / mass[c]) as Triple) : old,
    );
    if (!changed) break;
  }

  const total = mass.reduce((sum, m) => sum + m, 0);
  return centers
    .map((center, c) => ({ center, weight: mass[c] / total }))
    .filter((cluster) => cluster.weight > 0);
}

// Repeatedly joins the two closest clusters while they are too similar
function merge(clusters: Cluster[], distance: number): Cluster[] {
  const result = [...clusters];
  while (result.length > 1) {
    let pair = [0, 1];
    let min = Infinity;
    for (let i = 0; i < result.length; i++) {
      for (let j = i + 1; j < result.length; j++) {
        const d = squared(result[i].center, result[j].center);
        if (d < min) [min, pair] = [d, [i, j]];
      }
    }
    if (Math.sqrt(min) >= distance) break;
    const [i, j] = pair;
    const a = result[i], b = result[j];
    const weight = a.weight + b.weight;
    result[i] = {
      weight,
      center: a.center.map((v, d) => (v * a.weight + b.center[d] * b.weight) / weight) as Triple,
    };
    result.splice(j, 1);
  }
  return result;
}

// Weight of each pixel: 1 at the center of the image, less towards the borders
export function centerWeights(width: number, height: number, sigma = 0.3): number[] {
  return Array.from({ length: width * height }, (_, i) => {
    const x = ((i % width) + 0.5) / width - 0.5;
    const y = (Math.floor(i / width) + 0.5) / height - 0.5;
    return Math.exp(-(x * x + y * y) / (2 * sigma * sigma));
  });
}

// `data` is RGBA, as returned by CanvasRenderingContext2D.getImageData
export function dominantColors(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  { k = 6, maxColors = 4, mergeDistance = 0.08, minWeight = 0.05 }: PaletteOptions = {},
): DominantColor[] {
  const all = centerWeights(width, height);
  const points: Triple[] = [];
  const weights: number[] = [];

  for (let i = 0; i < width * height; i++) {
    if (data[4 * i + 3] < 128) continue; // transparent pixel
    points.push(rgbToOklab([data[4 * i] / 255, data[4 * i + 1] / 255, data[4 * i + 2] / 255]));
    weights.push(all[i]);
  }

  const clusters = merge(kmeans(points, weights, k), mergeDistance)
    .sort((a, b) => b.weight - a.weight);
  const kept = clusters.filter((c, i) => i === 0 || c.weight >= minWeight).slice(0, maxColors);
  const total = kept.reduce((sum, c) => sum + c.weight, 0);
  return kept.map((c) => ({ hex: oklabToHex(c.center), weight: c.weight / total }));
}
