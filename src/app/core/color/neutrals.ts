import { Material } from '../models/garment';
import { hexToRgb } from './conversions';
import { rgbToOklab, Triple } from './oklab';

// Neutrals go with every color. L, chroma and hue are measured in OKLab
export function isNeutral(hex: string, material: Material | null = null): boolean {
  const [L, a, b] = rgbToOklab([...hexToRgb(hex)] as Triple);
  const chroma = Math.hypot(a, b);
  const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;

  if (chroma < 0.04) return true; // white, gray, black
  if (L < 0.25) return true; // almost black, whatever the hue
  if (hue >= 50 && hue <= 105 && chroma < 0.08 && L > 0.6) return true; // beige, sand
  return material === 'denim' && hue >= 220 && hue <= 290; // blue denim
}