import { GarmentColor } from '../models/garment';
import { hexToRgb } from './conversions';
import { rgbToOklab, Triple } from './oklab';

// Colors picked by hand count as the same below this distance in OKLab.
// It is stricter than the automatic one: two shades chosen on purpose stay apart
export const SAME_COLOR = 0.05;
export const ADDED_WEIGHT = 0.05;

function distance(first: string, second: string): number {
  const p = rgbToOklab([...hexToRgb(first)] as Triple);
  const q = rgbToOklab([...hexToRgb(second)] as Triple);
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

// Index of the closest color that counts as the same, or -1
export function sameColor(colors: GarmentColor[], hex: string, skip = -1): number {
  let best = -1;
  let min = SAME_COLOR;
  colors.forEach((color, i) => {
    const d = distance(color.hex, hex);
    if (i !== skip && d < min) [best, min] = [i, d];
  });
  return best;
}

// The first color is the main one, so the largest share goes first
function byWeight(colors: GarmentColor[]): GarmentColor[] {
  return colors.sort((a, b) => b.weight - a.weight);
}

// If the new color coincides with another one, that one stays and takes both shares
export function replaceColor(colors: GarmentColor[], index: number, hex: string) {
  const other = sameColor(colors, hex, index);
  const result: GarmentColor[] = colors.map((color, i) => {
    if (other === -1) return i === index ? { ...color, hex, source: 'manual' } : { ...color };
    if (i !== other) return { ...color };
    return { ...color, weight: color.weight + colors[index].weight, source: 'manual' };
  });
  if (other !== -1) result.splice(index, 1);
  return { colors: byWeight(result), mergedInto: other === -1 ? null : colors[other].hex };
}

export function addColor(colors: GarmentColor[], hex: string): GarmentColor[] {
  if (sameColor(colors, hex) !== -1) return colors;
  const scaled = colors.map((c) => ({ ...c, weight: c.weight * (1 - ADDED_WEIGHT) }));
  return byWeight([...scaled, { hex, weight: ADDED_WEIGHT, source: 'manual' }]);
}

// The other weights grow in proportion, so that they still add up to 1
export function removeColor(colors: GarmentColor[], index: number): GarmentColor[] {
  if (colors.length < 2) return colors;
  const rest = colors.filter((_, i) => i !== index);
  const total = rest.reduce((sum, c) => sum + c.weight, 0);
  return rest.map((c) => ({ ...c, weight: c.weight / total }));
}