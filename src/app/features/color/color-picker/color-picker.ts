import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ColorService } from '../../../core/services/color-service';
import { ColorSearch, SearchMode } from '../../../shared/color-search/color-search';
import { ColorWheel } from '../../../shared/color-wheel/color-wheel';

import { HomeHeader } from '../../../shared/home-header/home-header';

import { HexCode } from '../../../shared/hex-code/hex-code';

@Component({
  selector: 'app-color-picker',
  imports: [HexCode, HomeHeader, ColorSearch, ColorWheel, RouterLink],
  templateUrl: './color-picker.html',
})
export class ColorPicker {
  private color = inject(ColorService);

  readonly hue = this.color.hue;
  readonly saturation = this.color.saturation;
  readonly value = this.color.value;
  readonly hex = this.color.hex;

  protected readonly modes: { value: SearchMode; label: string }[] = [
    { value: 'name', label: 'Name' },
    { value: 'hex', label: 'HEX' },
    { value: 'rgb', label: 'RGB' },
  ];
  // The open search form, if any
  readonly search = signal<SearchMode | null>(null);

  // A second tap on the same button closes the form
  protected toggle(mode: SearchMode) {
    this.search.update((open) => (open === mode ? null : mode));
  }
}