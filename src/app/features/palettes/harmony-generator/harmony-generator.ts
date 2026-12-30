import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HARMONIES, harmony, HarmonyId } from '../../../core/color/harmonies';
import { ColorService } from '../../../core/services/color-service';
import { ColorWheel } from '../../../shared/color-wheel/color-wheel';
import { HexCode } from '../../../shared/hex-code/hex-code';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-harmony-generator',
  imports: [ColorWheel, HexCode, PageHeader, RouterLink],
  templateUrl: './harmony-generator.html',
})
export class HarmonyGenerator {
  private color = inject(ColorService);

  // The base color is the one of the home page
  readonly hue = this.color.hue;
  readonly saturation = this.color.saturation;
  readonly value = this.color.value;

  readonly harmonies = HARMONIES;
  readonly type = signal<HarmonyId>('complementary');
  readonly colors = computed(() => harmony(this.color.hex(), this.type()));
  readonly query = computed(() => ({ colors: this.colors().map((c) => c.slice(1)).join('-') }));
}