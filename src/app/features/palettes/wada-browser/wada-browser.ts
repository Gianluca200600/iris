import { Component, computed, inject, resource, signal } from '@angular/core';
import { PaletteService } from '../../../core/services/palette-service';
import { SettingsService } from '../../../core/services/settings-service';
import { WadaService } from '../../../core/services/wada-service';
import { WadaColor } from '../../../core/color/wada';
import { HexCode } from '../../../shared/hex-code/hex-code';
import { PageHeader } from '../../../shared/page-header/page-header';

const PAGE = 20;

@Component({
  selector: 'app-wada-browser',
  imports: [HexCode, PageHeader],
  templateUrl: './wada-browser.html',
})
export class WadaBrowser {
  private wada = inject(WadaService);
  private palettes = inject(PaletteService);
  protected showNames = inject(SettingsService).showColorNames;

  readonly sizes = [0, 2, 3, 4]; // 0 = any number of colors
  readonly size = signal(0);
  readonly search = signal('');
  readonly shown = signal(PAGE);
  readonly saved = signal<number[]>([]);
  readonly error = signal('');

  private combinations = resource({
    loader: async () => {
      const groups = new Map<number, WadaColor[]>();
      for (const color of await this.wada.colors()) {
        for (const id of color.combinations) groups.set(id, [...(groups.get(id) ?? []), color]);
      }
      return [...groups].sort(([a], [b]) => a - b).map(([id, colors]) => ({ id, colors }));
    },
  });
  readonly loading = this.combinations.isLoading;
  readonly failed = computed(() => !!this.combinations.error());

  // Filtered by number of colors and by name of one of the colors
  readonly found = computed(() => {
    if (!this.combinations.hasValue()) return [];
    const size = this.size();
    const text = this.search().trim().toLowerCase();
    return this.combinations.value().filter(({ colors }) =>
      (!size || colors.length === size) &&
      (!text || colors.some((c) => c.name.toLowerCase().includes(text))));
  });
  readonly page = computed(() => this.found().slice(0, this.shown()));

  filter(size: number) {
    this.size.set(size);
    this.shown.set(PAGE);
  }

  type(text: string) {
    this.search.set(text);
    this.shown.set(PAGE);
  }

  more() {
    this.shown.update((n) => n + PAGE);
  }

  async save(id: number, colors: WadaColor[]) {
    this.error.set('');
    try {
      await this.palettes.saveWada(id, colors.map((c) => c.hex));
      this.saved.update((ids) => [...ids, id]);
    } catch (error) {
      console.error(error);
      this.error.set('Unable to save the palette.');
    }
  }
}