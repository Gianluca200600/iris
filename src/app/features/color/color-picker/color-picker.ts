import { Location } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ColorService } from '../../../core/services/color-service';
import { ColorCard } from '../../../shared/color-card/color-card';
import { ColorSearch, SearchMode } from '../../../shared/color-search/color-search';
import { ColorWheel } from '../../../shared/color-wheel/color-wheel';
import { HomeHeader } from '../../../shared/home-header/home-header';
import { Icon } from '../../../shared/icon/icon';

const MODES: readonly string[] = ['name', 'hex', 'rgb'];

@Component({
  selector: 'app-color-picker',
  imports: [ColorCard, ColorSearch, ColorWheel, HomeHeader, Icon, RouterLink],
  templateUrl: './color-picker.html',
})
export class ColorPicker {
  private color = inject(ColorService);
  private router = inject(Router);
  private location = inject(Location);

  readonly hue = this.color.hue;
  readonly saturation = this.color.saturation;
  readonly value = this.color.value;
  readonly hex = this.color.hex;

  // From the query parameter: the Android back button closes the search
  readonly search = input<string>();
  readonly mode = computed(() =>
    MODES.includes(this.search() ?? '') ? (this.search() as SearchMode) : null);

  // One tick every 5 degrees around the wheel, longer every 30
  protected readonly ticks = Array.from({ length: 72 }, (_, i) => ({
    angle: i * 5, long: i % 6 === 0,
  }));

  select(hex: string) {
    this.color.select(hex);
  }

  closeSearch() {
    // 1 means the app opened directly on the search
    if ((history.state?.navigationId ?? 1) > 1) this.location.back();
    else this.router.navigateByUrl('/color', { replaceUrl: true });
  }
}