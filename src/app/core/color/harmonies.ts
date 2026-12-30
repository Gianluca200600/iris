import { hexToRgb } from './conversions';
import { oklabToHex, rgbToOklab, Triple } from './oklab';

// Hue offsets in degrees, measured in OKLCh
export const HARMONIES = [
  { id: 'complementary', label: 'Complementary', offsets: [0, 180] },
  { id: 'analogous', label: 'Analogous', offsets: [-30, 0, 30] },
  { id: 'split', label: 'Split complementary', offsets: [0, 150, 210] },
  { id: 'triadic', label: 'Triadic', offsets: [0, 120, 240] },
  { id: 'tetradic', label: 'Tetradic', offsets: [0, 90, 180, 270] },
  { id: 'monochromatic', label: 'Monochromatic', offsets: [0, 0, 0, 0] },
] as const;

export type HarmonyId = (typeof HARMONIES)[number]['id'];

const toLab = (hex: string) => rgbToOklab([...hexToRgb(hex)] as Triple);

// Lightness and hue are kept: the chroma is lowered until the color exists in sRGB
function toHex(L: number, C: number, h: number): string {
  for (let chroma = C; ; chroma *= 0.95) {
    const lab: Triple = [L, chroma * Math.cos(h), chroma * Math.sin(h)];
    const hex = oklabToHex(lab);
    const back = toLab(hex);
    if (chroma < 0.001 || Math.hypot(...back.map((v, i) => v - lab[i])) < 0.01) return hex;
  }
}

export function harmony(base: string, id: HarmonyId): string[] {
  const { offsets } = HARMONIES.find((h) => h.id === id)!;
  const [L, a, b] = toLab(base);
  const C = Math.hypot(a, b);
  const h = Math.atan2(b, a);

  if (id === 'monochromatic') {
    // The base and three other lightness steps of the same hue
    const steps = [0.3, 0.5, 0.7, 0.9].sort((x, y) => Math.abs(x - L) - Math.abs(y - L)).slice(1);
    return [base.toUpperCase(), ...steps.sort().map((l) => toHex(l, C, h))];
  }
  return offsets.map((offset) =>
    offset === 0 ? base.toUpperCase() : toHex(L, C, h + (offset * Math.PI) / 180));
}