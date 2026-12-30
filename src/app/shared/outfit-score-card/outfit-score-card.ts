import { Component, computed, inject, input, resource } from '@angular/core';
import { outfitScore } from '../../core/color/outfit-score';
import { Garment } from '../../core/models/garment';
import { SettingsService } from '../../core/services/settings-service';
import { WadaService } from '../../core/services/wada-service';

@Component({
  selector: 'app-outfit-score-card',
  templateUrl: './outfit-score-card.html',
})
export class OutfitScoreCard {
  private wada = inject(WadaService);
  protected showNames = inject(SettingsService).showColorNames;

  readonly garments = input.required<Garment[]>();

  private dictionary = resource({ loader: () => this.wada.colors() });
  readonly failed = computed(() => !!this.dictionary.error());
  readonly result = computed(() =>
    this.dictionary.hasValue() ? outfitScore(this.garments(), this.dictionary.value()) : null,
  );
}