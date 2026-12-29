import { computed, Injectable, signal } from '@angular/core';
import { hsvToHex } from '../color/hsv';

/** Keeps the selected color while the user moves between pages. */
@Injectable({ providedIn: 'root' })
export class ColorService {

  // Initial color is CORAL
  readonly hue = signal(11.93);
  readonly saturation = signal(0.651);
  readonly value = signal(1);

  readonly hex = computed(() => hsvToHex(this.hue(), this.saturation(), this.value()));

}