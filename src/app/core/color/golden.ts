import { hexToRgb, toLinear } from './conversions';
import { hsvToHex } from './hsv';

export const PHI = (1 + Math.sqrt(5)) / 2;
const GOLDEN_ANGLE = 137.5; // degrees

export interface GoldenColor {
  role: 'Light' | 'Base' | 'Accent' | 'Text';
  hex: string;
  share?: number; // fraction of the total area, none for text
}

// n shares that sum to 1: phi^-1, phi^-3, ..., and the last one takes the rest
export function goldenShares(n: number): number[] {
  return Array.from({ length: n }, (_, i) =>
    PHI ** -(i < n - 1 ? 2 * i + 1 : 2 * n - 2),
  );
}

export function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const [r, g, b] = hexToRgb(hex);
  const v = Math.max(r, g, b);
  const d = v - Math.min(r, g, b);
  let h = 0; // grays have no hue
  if (d > 0) {
    if (v === r) h = (g - b) / d;
    else if (v === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return { h: (h * 60 + 360) % 360, s: v === 0 ? 0 : d / v, v };
}

// Black or white, whichever is more readable on the given color
export function readableOn(hex: string): '#000000' | '#FFFFFF' {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#FFFFFF';
}

export function goldenPalette(base: string): GoldenColor[] {
  const { h, s, v } = hexToHsv(base);
  const [light, main, accent] = goldenShares(3);
  return [
    { role: 'Light', hex: hsvToHex(h, s * 0.1, 0.97), share: light },
    { role: 'Base', hex: base.toUpperCase(), share: main },
    { role: 'Accent', hex: hsvToHex((h - GOLDEN_ANGLE + 360) % 360, s, 0.95), share: accent },
    { role: 'Text', hex: hsvToHex(h, s, v * 0.382) },
  ];
}