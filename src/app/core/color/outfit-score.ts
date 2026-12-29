import { Category, Garment } from '../models/garment';
import { hexToLab, Lab } from './conversions';
import { deltaE00 } from './delta-e';
import { similarity } from './matching';
import { isNeutral } from './neutrals';
import { WadaColor } from './wada';

const TAU = 18; // same tolerance as the score of a garment
const SIMILAR = 10; // closer colors (ΔE00) count as one

// How much each category shows in an outfit
export const CATEGORY_WEIGHTS: Record<Category, number> = {
  outerwear: 1, dress: 1, trousers: 1, top: 0.8, knitwear: 0.8, shoes: 0.5, accessory: 0.3,
};

export interface OutfitScore {
  score: number; // from 0 to 100
  combination: number | null; // null when there is nothing to compare
  colors: WadaColor[];
  neutrals: string[]; // main colors that were treated as wildcards
}

interface Group {
  lab: Lab;
  weight: number;
}

// One group for each different color; the heaviest garment gives the color
function group(colors: Group[]): Group[] {
  const groups: Group[] = [];
  for (const color of [...colors].sort((a, b) => b.weight - a.weight)) {
    const similar = groups.find((g) => deltaE00(g.lab, color.lab) < SIMILAR);
    if (similar) similar.weight += color.weight;
    else groups.push({ ...color });
  }
  return groups;
}

// Largest weighted similarity pairing each group with a different color
function best(groups: Group[], colors: WadaColor[], used = new Set<WadaColor>(), i = 0): number {
  if (i === groups.length) return 0;
  let max = best(groups, colors, used, i + 1); // this group stays unpaired
  for (const color of colors) {
    if (used.has(color)) continue;
    used.add(color);
    const s = groups[i].weight * similarity(deltaE00(groups[i].lab, color.lab), TAU);
    max = Math.max(max, s + best(groups, colors, used, i + 1));
    used.delete(color);
  }
  return max;
}

// Null with fewer than two garments
export function outfitScore(
  garments: Pick<Garment, 'category' | 'material' | 'colors'>[],
  wada: readonly WadaColor[],
): OutfitScore | null {
  if (garments.length < 2) return null;

  const neutrals: string[] = [];
  const chromatic: Group[] = [];
  for (const { category, material, colors } of garments) {
    const { hex } = colors[0]; // the main color only
    if (isNeutral(hex, material)) neutrals.push(hex);
    else chromatic.push({ lab: hexToLab(hex), weight: CATEGORY_WEIGHTS[category] });
  }

  const groups = group(chromatic);
  // A single color, with or without neutrals, always works
  if (groups.length < 2) return { score: 100, combination: null, colors: [], neutrals };

  const combinations = new Map<number, WadaColor[]>();
  for (const color of wada) {
    for (const id of color.combinations) {
      combinations.set(id, [...(combinations.get(id) ?? []), color]);
    }
  }

  const total = groups.reduce((sum, g) => sum + g.weight, 0);
  let result: OutfitScore = { score: -1, combination: null, colors: [], neutrals };
  for (const [combination, colors] of combinations) {
    const score = (best(groups, colors) / total) * 100;
    if (score > result.score) result = { score, combination, colors, neutrals };
  }
  return { ...result, score: Math.round(result.score) };
}