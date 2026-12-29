import { Component, computed, inject, input, resource } from '@angular/core';
import { colorScore, SCORED_COLORS } from '../../core/color/score';
import { SettingsService } from '../../core/services/settings-service';
import { WadaService } from '../../core/services/wada-service';

@Component({
  selector: 'app-color-score',
  templateUrl: './color-score.html',
})
export class ColorScore {
  private wada = inject(WadaService);
  protected showNames = inject(SettingsService).showColorNames;

  readonly colors = input.required<string[]>(); // the main color first
  readonly scored = computed(() => Math.min(this.colors().length, SCORED_COLORS));

  readonly result = resource({
    params: () => this.colors().slice(0, SCORED_COLORS).join(),
    loader: async ({ params }) => colorScore(params.split(','), await this.wada.colors()),
  });
}