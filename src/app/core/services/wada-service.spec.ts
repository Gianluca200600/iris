import { TestBed } from '@angular/core/testing';
import { WadaService } from './wada-service';

describe('WadaService', () => {
  let wada: WadaService;
  beforeEach(() => (wada = TestBed.inject(WadaService)));

  it('load 159 colors', async () => {
    expect((await wada.colors()).length).toBe(159);
  });

  it('find color cloasest to coral', async () => {
    const [first] = await wada.nearest('#FF7A59');
    expect(first.color.name).toBe('Grenadine Pink');
    expect(first.distance).toBeCloseTo(3.1, 1);
  });

  it('every combination has at least two colors', async () => {
    for (let id = 1; id <= 348; id++) {
      expect((await wada.combination(id)).length).toBeGreaterThanOrEqual(2);
    }
  });
});