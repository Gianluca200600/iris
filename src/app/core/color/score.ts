import { hexToLab } from './conversions';
import { match } from './matching';
import { WadaColor } from './wada';

export const SCORED_COLORS = 3; // the main colors that count

// More tolerant than the wardrobe search, and without a cut-off: the score drops smoothly
const SCORING = { tau: 18, maxDistance: Infinity };

export interface ColorScore {
  score: number; // from 0 to 100
  combination: number; // id of the closest Wada combination
  colors: WadaColor[];
}

// How close the main colors are to a combination of Wada's dictionary.
// `hexes` are sorted by importance; null with fewer than two colors
export function colorScore(hexes: string[], wada: readonly WadaColor[]): ColorScore | null {
  const targets = hexes.slice(0, SCORED_COLORS).map(hexToLab);
  if (targets.length < 2) return null;

  const combinations = new Map<number, WadaColor[]>();
  for (const color of wada) {
    for (const id of color.combinations) {
      combinations.set(id, [...(combinations.get(id) ?? []), color]);
    }
  }

  let best: ColorScore | null = null;
  for (const [combination, colors] of combinations) {
    if (colors.length < targets.length) continue;
    // Each color is paired with a different color of the combination
    const result = match(targets, colors.map((item) => ({ item, lab: item.lab })), SCORING);
    const score = result.score * 100;
    if (!best || score > best.score) best = { score, combination, colors };
  }
  return best && { ...best, score: Math.round(best.score) };
}