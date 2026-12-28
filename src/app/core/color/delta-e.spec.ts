import { deltaE00, deltaE76 } from './delta-e';

const lab = (L: number, a: number, b: number) => ({ L, a, b });

// Coppie di riferimento da Sharma, Wu, Dalal (2005): L1 a1 b1 L2 a2 b2 ΔE00
const SHARMA = [
  [50, 2.6772, -79.7751, 50, 0, -82.7485, 2.0425],
  [50, 3.1571, -77.2803, 50, 0, -82.7485, 2.8615],
  [50, 2.8361, -74.02, 50, 0, -82.7485, 3.4412],
  [50, 0, 0, 50, -1, 2, 2.3669],
  [50, 2.49, -0.001, 50, -2.49, 0.0009, 7.1792],
  [50, 2.49, -0.001, 50, -2.49, 0.0011, 7.2195],
  [50, 2.5, 0, 73, 25, -18, 27.1492],
  [60.2574, -34.0099, 36.2677, 60.4626, -34.1751, 39.4387, 1.2644],
  [2.0776, 0.0795, -1.135, 0.9033, -0.0636, -0.5514, 0.9082],
];

describe('deltaE00', () => {
  SHARMA.forEach(([L1, a1, b1, L2, a2, b2, expected], i) => {
    it(`coppia di riferimento ${i + 1}`, () => {
      const p = lab(L1, a1, b1);
      const q = lab(L2, a2, b2);
      expect(deltaE00(p, q)).toBeCloseTo(expected, 4);
      expect(deltaE00(q, p)).toBeCloseTo(expected, 4);
    });
  });
});

describe('deltaE76', () => {
  it('è la distanza euclidea', () => {
    expect(deltaE76(lab(0, 0, 0), lab(2, 3, 6))).toBe(7);
  });
});