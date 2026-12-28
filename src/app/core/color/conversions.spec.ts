import { hexToLab } from './conversions';

describe('hexToLab', () => {
  const cases = [
    ['#FFFFFF', 100, 0, 0],
    ['#000000', 0, 0, 0],
  ] as const;

  for (const [hex, L, a, b] of cases) {
    it(`converte ${hex}`, () => {
      const lab = hexToLab(hex);
      expect(lab.L).toBeCloseTo(L, 1);
      expect(lab.a).toBeCloseTo(a, 1);
      expect(lab.b).toBeCloseTo(b, 1);
    });
  }

  it('do not accpet invalid HEX', () => {
    expect(() => hexToLab('#12')).toThrow();
  });
});