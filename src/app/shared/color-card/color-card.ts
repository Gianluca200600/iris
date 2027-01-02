import { Component, computed, inject, input, output, resource } from '@angular/core';
import { hexToLab } from '../../core/color/conversions';
import { deltaE00 } from '../../core/color/delta-e';
import { SettingsService } from '../../core/services/settings-service';
import { WadaService } from '../../core/services/wada-service';
import { HexCode } from '../hex-code/hex-code';

// How far two colors look, from their CIEDE2000 distance as shown (one decimal)
export function closeness(distance: number): string {
  const d = Math.round(distance * 10) / 10;
  if (d < 1) return 'Virtually identical';
  if (d < 4) return 'Very close';
  if (d < 8) return 'Close';
  if (d < 13) return 'Similar';
  return 'Distant';
}

// The selected color with its code. It has a name only if it is a Wada color;
// otherwise it is linked to the closest Wada color, with their distance
@Component({
  selector: 'app-color-card',
  imports: [HexCode],
  templateUrl: './color-card.html',
  host: { class: 'block' },
})
export class ColorCard {
  protected readonly closeness = closeness;
  private wada = inject(WadaService);
  protected showNames = inject(SettingsService).showColorNames;

  readonly hex = input.required<string>();
  readonly label = input('Your color'); // line above the name
  readonly picked = output<string>(); // the closest Wada color was tapped

  private readonly colors = resource({ loader: () => this.wada.colors() });
  private readonly labs = computed(() =>
    this.colors.hasValue()
      ? this.colors.value().map(({ name, hex }) => ({ name, hex, lab: hexToLab(hex) })) : []);

  // The Wada color at the smallest distance (CIEDE2000), null while loading
  private readonly closest = computed(() => {
    const target = hexToLab(this.hex());
    let best: { name: string; hex: string; distance: number } | null = null;
    let min = Infinity;
    for (const color of this.labs()) {
      const distance = deltaE00(target, color.lab);
      if (distance < min) [best, min] = [{ name: color.name, hex: color.hex, distance }, distance];
    }
    return best;
  });

  readonly exact = computed(() =>
    this.closest()?.hex.toUpperCase() === this.hex().toUpperCase() ? this.closest() : null);

  readonly suggestion = computed(() => {
    const color = this.closest();
    return color && !this.exact() ? { ...color, hex: color.hex.toUpperCase() } : null;
  });
}