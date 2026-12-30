import { hexToRgb, toLinear } from './conversions';

// WCAG 2 relative luminance
function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// From 1 (same color) to 21 (black and white)
export function contrastRatio(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

export const LEVELS = [
  { label: 'Normal text AA', minimum: 4.5 },
  { label: 'Normal text AAA', minimum: 7 },
  { label: 'Large text AA', minimum: 3 },
  { label: 'Large text AAA', minimum: 4.5 },
  { label: 'Buttons and icons AA', minimum: 3 },
];