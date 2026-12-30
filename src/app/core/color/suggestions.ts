import { Garment } from '../models/garment';
import { hexToLab } from './conversions';
import { deltaE00 } from './delta-e';
import { match } from './matching';
import { combination, WadaColor } from './wada';

const OWNED = 10; // closer than this (ΔE00), the color is already in the wardrobe

export interface Suggestion {
  color: WadaColor;
  combinations: number[]; // completed by adding this color
  partners: Garment[]; // garments it would go with
}

// Colors that would complete the most combinations of Wada: all the other colors
// of the combination are already covered by different garments
export function suggestColors(
  garments: Garment[],
  wada: readonly WadaColor[],
  limit = 8,
): Suggestion[] {
  const candidates = garments.map((g) => ({ item: g, lab: hexToLab(g.colors[0].hex) }));
  const suggestions: (Suggestion & { quality: number })[] = [];

  for (const color of wada) {
    if (candidates.some((c) => deltaE00(c.lab, color.lab) < OWNED)) continue;

    const completed: number[] = [];
    const partners = new Set<Garment>();
    let quality = 0;
    for (const id of color.combinations) {
      const others = combination(wada, id).filter((c) => c.name !== color.name);
      if (others.length === 0) continue;
      const { slots, score } = match(others.map((c) => c.lab), candidates);
      if (slots.some((s) => s === null)) continue;
      completed.push(id);
      slots.forEach((s) => partners.add(s!));
      quality += score;
    }
    if (completed.length) {
      suggestions.push({ color, combinations: completed, partners: [...partners], quality });
    }
  }
  return suggestions
    .sort((a, b) => b.combinations.length - a.combinations.length || b.quality - a.quality)
    .slice(0, limit)
    .map(({ color, combinations, partners }) => ({ color, combinations, partners }));
}