import { hexToRgb, toLinear } from './conversions';
import { hsvToHex } from './hsv';
import { goldenPalette, goldenShares, hexToHsv } from './golden';

describe('goldenShares', () => {
  it('matches the three-color distribution', () => {
    expect(goldenShares(3).map((x) => +(x * 100).toFixed(1))).toEqual([61.8, 23.6, 14.6]);
  });

  it('extends to four colors', () => {
    expect(goldenShares(4).map((x) => +(x * 100).toFixed(1))).toEqual([61.8, 23.6, 9, 5.6]);
  });

  it('always sums to 1', () => {
    for (const n of [2, 3, 4, 5]) {
      expect(goldenShares(n).reduce((a, b) => a + b)).toBeCloseTo(1, 10);
    }
  });
});

function contrast(x: string, y: string): number {
  const luminance = (hex: string) => {
    const [r, g, b] = hexToRgb(hex).map(toLinear);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [low, high] = [luminance(x), luminance(y)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

describe('goldenPalette', () => {
  const colors = goldenPalette('#FF7A59');
  const [light, base, accent, text] = colors.map((c) => hexToHsv(c.hex));

  it('keeps the text color out of the distribution', () => {
    expect(colors[3].share).toBeUndefined();
    expect(colors.reduce((sum, c) => sum + (c.share ?? 0), 0)).toBeCloseTo(1, 10);
  });

  it('rotates the accent hue by the golden angle', () => {
    expect(accent.h).toBeCloseTo((base.h - 137.5 + 360) % 360, 0);
    expect(accent.v).toBeCloseTo(0.95, 2);
  });

  it('builds the light and text colors', () => {
    expect(light.s).toBeCloseTo(base.s * 0.1, 2);
    expect(light.v).toBeCloseTo(0.97, 2);
    expect(text.v).toBeCloseTo(base.v * 0.382, 2);
  });

  it('keeps the text readable on the light color for any base', () => {
    for (let h = 0; h < 360; h += 15) {
      for (const s of [0, 0.5, 1]) {
        for (const v of [0.2, 0.6, 1]) {
          const palette = goldenPalette(hsvToHex(h, s, v));
          expect(contrast(palette[3].hex, palette[0].hex)).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
});