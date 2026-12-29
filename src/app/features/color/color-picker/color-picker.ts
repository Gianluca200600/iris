import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { hsvToHex } from '../../../core/color/hsv';
import { ColorWheel } from '../../../shared/color-wheel/color-wheel';
import { ColorService } from '../../../core/services/color-service';

@Component({
  selector: 'app-color-picker',
  imports: [ColorWheel, RouterLink],
  templateUrl: './color-picker.html',
})
export class ColorPicker {
  
  private color = inject(ColorService);

  readonly hue = this.color.hue;
  readonly saturation = this.color.saturation;
  readonly value = this.color.value;
  readonly hex = this.color.hex;

}