import { Shade } from '../models/garment';
import { hexToRgb } from './conversions';
import { SAME_COLOR } from './edit-colors';
import { centerWeights } from './kmeans';
import { rgbToOklab, Triple } from './oklab';

const MIN_SHARE = 0.005; // a chosen color never drops to zero

const lab = (hex: string) => rgbToOklab([...hexToRgb(hex)] as Triple);
const squared = (p: Triple, q: Triple) =>
  (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;

// Share of the photo of each color: every pixel goes to the closest center (a Voronoi
// partition). Shades count for their color, or for none if they were removed.
// `data` is RGBA; returns null when no pixel belongs to the colors
export function shares(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  colors: string[],
  shades: Shade[] = [],
): number[] | null {
  const centers = [
    ...colors.map((hex, owner) => ({ point: lab(hex), owner })),
    ...shades.map(({ hex, of }) => ({ point: lab(hex), owner: of ? colors.indexOf(of) : -1 })),
  ];
  const weights = centerWeights(width, height);
  const totals = colors.map(() => 0);

  for (let i = 0; i < width * height; i++) {
    if (data[4 * i + 3] < 128) continue; // transparent pixel
    const p = rgbToOklab([data[4 * i] / 255, data[4 * i + 1] / 255, data[4 * i + 2] / 255]);
    let best = centers[0];
    let min = Infinity;
    for (const center of centers) {
      const d = squared(p, center.point);
      if (d < min) [best, min] = [center, d];
    }
    if (best.owner >= 0) totals[best.owner] += weights[i];
  }

  const total = totals.reduce((sum, v) => sum + v, 0);
  if (total === 0) return null;
  const floored = totals.map((v) => Math.max(v / total, MIN_SHARE));
  const sum = floored.reduce((a, b) => a + b, 0);
  return floored.map((v) => v / sum);
}

// The shades of a color follow it when it changes; null when it is removed
export function moveShades(shades: Shade[], from: string, to: string | null): Shade[] {
  return shades.map((s) => (s.of === from ? { ...s, of: to } : s));
}

// A color chosen again is no longer a shade of something else
export function dropShades(shades: Shade[], hex: string): Shade[] {
  const chosen = lab(hex);
  return shades.filter((s) => Math.sqrt(squared(lab(s.hex), chosen)) >= SAME_COLOR);
}