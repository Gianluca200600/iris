import { Component, computed, inject, input, resource } from '@angular/core';
import { kNearest } from '../../core/color/wada';
import { SettingsService } from '../../core/services/settings-service';
import { WadaService } from '../../core/services/wada-service';
import { HexCode } from '../hex-code/hex-code';

// The selected color with its code. It has a name only if it is a Wada color;
// otherwise the closest Wada color is shown underneath
@Component({
  selector: 'app-color-card',
  imports: [HexCode],
  templateUrl: './color-card.html',
  host: { class: 'block' },
})
export class ColorCard {
  private wada = inject(WadaService);
  protected showNames = inject(SettingsService).showColorNames;

  readonly hex = input.required<string>();
  readonly label = input(''); // optional line above the name
  readonly codeClass = input('bg-primary text-on-primary'); // colors of the code button

  private readonly colors = resource({ loader: () => this.wada.colors() });
  private readonly closest = computed(() =>
    this.colors.hasValue() ? kNearest(this.colors.value(), this.hex(), 1)[0].color : null);

  readonly exact = computed(() =>
    this.closest()?.hex.toUpperCase() === this.hex().toUpperCase() ? this.closest() : null);

  readonly suggestion = computed(() => {
    const color = this.closest();
    return color && !this.exact() ? { name: color.name, hex: color.hex.toUpperCase() } : null;
  });
}