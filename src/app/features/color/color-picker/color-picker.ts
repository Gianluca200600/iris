import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ColorWheel } from '../../../shared/color-wheel/color-wheel';
import { ColorService } from '../../../core/services/color-service';
import { PageHeader } from '../../../shared/page-header/page-header';
import { HexCode } from '../../../shared/hex-code/hex-code';

@Component({
  selector: 'app-color-picker',
  imports: [ColorWheel, RouterLink, PageHeader, HexCode],
  templateUrl: './color-picker.html',
})
export class ColorPicker {
  
  private color = inject(ColorService);

  readonly hue = this.color.hue;
  readonly saturation = this.color.saturation;
  readonly value = this.color.value;
  readonly hex = this.color.hex;

}