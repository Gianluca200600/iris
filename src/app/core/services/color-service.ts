import { computed, Injectable, signal } from '@angular/core';
import { hexToRgb } from '../color/conversions';
import { hsvToHex } from '../color/hsv';

// Keeps the selected color while the user moves between pages
@Injectable({ providedIn: 'root' })
export class ColorService {
  // Initial color: coral
  readonly hue = signal(11.93);
  readonly saturation = signal(0.651);
  readonly value = signal(1);

  readonly hex = computed(() => hsvToHex(this.hue(), this.saturation(), this.value()));

  // Moves the wheel and the brightness to a given color
  select(hex: string) {
    const [r, g, b] = hexToRgb(hex);
    const max = Math.max(r, g, b);
    const delta = max - Math.min(r, g, b);
    let hue = 0; // grays have no hue
    if (delta > 0) {
      if (max === r) hue = ((g - b) / delta + 6) % 6;
      else if (max === g) hue = (b - r) / delta + 2;
      else hue = (r - g) / delta + 4;
    }
    this.hue.set(hue * 60);
    this.saturation.set(max === 0 ? 0 : delta / max);
    this.value.set(max);
  }
}