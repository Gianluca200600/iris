import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { goldenPalette, readableOn } from '../../../core/color/golden';
import { PaletteService } from '../../../core/services/palette-service';
import { WadaService } from '../../../core/services/wada-service';

import { PageHeader } from '../../../shared/page-header/page-header';

import { HexCode } from '../../../shared/hex-code/hex-code';

import { RouterLink } from '@angular/router';

import { SettingsService } from '../../../core/services/settings-service';

@Component({
  selector: 'app-color-detail',
  imports: [HexCode, PageHeader, RouterLink],
  templateUrl: './color-detail.html',
})
export class ColorDetail {
  private wada = inject(WadaService);
  protected showNames = inject(SettingsService).showColorNames;
  private palettes = inject(PaletteService);

  // Ids of the combinations saved during this visit
  readonly saved = signal<number[]>([]);

  readonly error = signal('');

  async save(id: number, colors: { hex: string }[]) {
    this.error.set('');
    // Mark first, so that a double tap does not save twice
    this.saved.update((ids) => [...ids, id]);
    try {
      await this.palettes.saveWada(id, colors.map((c) => c.hex));
    } catch (error) {
      this.saved.update((ids) => ids.filter((x) => x !== id));
      console.error(error);
      this.error.set('Unable to save the palette.');
    }
  }

  // From the `color/:hex` route, without the leading #
  readonly hex = input.required<string>();
  readonly color = computed(() => `#${this.hex().toUpperCase()}`);

  // Empty if the route does not contain a valid color
  readonly golden = computed(() =>
    /^#[0-9A-F]{6}$/.test(this.color()) ? goldenPalette(this.color()) : [],
  );

  protected readonly readableOn = readableOn;

  readonly result = resource({
    params: () => this.color(),
    loader: async ({ params }) => {
      const [{ color, distance }] = await this.wada.nearest(params, 1);
      const combinations = await Promise.all(
        color.combinations.map(async (id) => ({
          id,
          colors: await this.wada.combination(id),
        })),
      );
      return { anchor: color, distance, combinations };
    },
  });
}