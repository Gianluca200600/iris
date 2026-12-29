import { GarmentColor } from '../models/garment';
import { addColor, removeColor, replaceColor } from './edit-colors';

const colors: GarmentColor[] = [
  { hex: '#28468D', weight: 0.6, source: 'auto' },
  { hex: '#E5E1D6', weight: 0.3, source: 'auto' },
  { hex: '#122045', weight: 0.1, source: 'auto' },
];

describe('edit colors', () => {
  it('merges a shadow into the color picked for it', () => {
    const result = replaceColor(colors, 2, '#29478E');
    expect(result.mergedInto).toBe('#28468D');
    expect(result.colors.map((c) => c.hex)).toEqual(['#28468D', '#E5E1D6']);
    expect(result.colors[0].weight).toBeCloseTo(0.7);
  });

  it('replaces a color with a different one', () => {
    const result = replaceColor(colors, 2, '#C0392B');
    expect(result.mergedInto).toBeNull();
    expect(result.colors[2]).toEqual({ hex: '#C0392B', weight: 0.1, source: 'manual' });
  });

  it('keeps the weights adding up to 1', () => {
    for (const result of [addColor(colors, '#C0392B'), removeColor(colors, 0)]) {
      expect(result.reduce((sum, c) => sum + c.weight, 0)).toBeCloseTo(1);
    }
  });

  it('does not add a color that is already there', () => {
    expect(addColor(colors, '#28468D')).toBe(colors);
  });
});