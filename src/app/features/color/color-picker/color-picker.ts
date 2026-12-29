import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ColorService } from '../../../core/services/color-service';
import { ColorWheel } from '../../../shared/color-wheel/color-wheel';

import { HomeHeader } from '../../../shared/home-header/home-header';

import { HexCode } from '../../../shared/hex-code/hex-code';

@Component({
  selector: 'app-color-picker',
  imports: [HexCode, HomeHeader, ColorWheel, RouterLink],
  templateUrl: './color-picker.html',
})
export class ColorPicker {
  private color = inject(ColorService);

  readonly hue = this.color.hue;
  readonly saturation = this.color.saturation;
  readonly value = this.color.value;
  readonly hex = this.color.hex;
}
