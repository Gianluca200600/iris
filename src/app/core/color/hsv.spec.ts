import { hsvToHex } from './hsv';

describe('hsvToHex', () => {

  it('converts the primary colors', () => {
    expect(hsvToHex(0, 1, 1)).toBe('#FF0000');
    expect(hsvToHex(120, 1, 1)).toBe('#00FF00');
    expect(hsvToHex(240, 1, 1)).toBe('#0000FF');
  });

  it('converts coral', () => {
    expect(hsvToHex(11.93, 0.651, 1)).toBe('#FF7A59');
  });
  
});