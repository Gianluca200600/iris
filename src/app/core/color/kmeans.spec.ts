import { dominantColors } from './kmeans';
import { oklabToHex, rgbToOklab } from './oklab';

// A square image whose pixel colors are given by a function
function image(size: number, color: (x: number, y: number) => number[]) {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) data.set([...color(x, y), 255], (y * size + x) * 4);
  }
  return data;
}

const RED = [200, 30, 40];
const BLUE = [30, 60, 180];

describe('dominantColors', () => {
  it('finds the two colors, with the central one first', () => {
    const data = image(40, (x, y) => (x >= 10 && x < 30 && y >= 5 && y < 35 ? RED : BLUE));
    const colors = dominantColors(data, 40, 40);
    expect(colors.map((c) => c.hex)).toEqual(['#C81E28', '#1E3CB4']);
    expect(colors[0].weight).toBeGreaterThan(0.5);
  });

  it('merges similar shades', () => {
    const data = image(20, (x) => [200 + (x % 5), 30, 40]);
    expect(dominantColors(data, 20, 20).length).toBe(1);
  });

  it('gives weights that add up to 1, always with the same result', () => {
    const data = image(30, (x, y) => [(x * 8) % 256, (y * 8) % 256, 128]);
    const colors = dominantColors(data, 30, 30);
    expect(colors.reduce((sum, c) => sum + c.weight, 0)).toBeCloseTo(1);
    expect(dominantColors(data, 30, 30)).toEqual(colors);
  });

  it('returns nothing for a transparent image', () => {
    expect(dominantColors(new Uint8ClampedArray(16), 2, 2)).toEqual([]);
  });
});

describe('OKLab', () => {
  it('converts to OKLab and back', () => {
    expect(oklabToHex(rgbToOklab([1, 122 / 255, 89 / 255]))).toBe('#FF7A59');
    expect(rgbToOklab([1, 1, 1])[0]).toBeCloseTo(1, 4);
  });
});
