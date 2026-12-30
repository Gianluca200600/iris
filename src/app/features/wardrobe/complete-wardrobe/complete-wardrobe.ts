import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { suggestColors } from '../../../core/color/suggestions';
import { SettingsService } from '../../../core/services/settings-service';
import { WadaService } from '../../../core/services/wada-service';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { GarmentThumb } from '../../../shared/garment-thumb/garment-thumb';
import { HexCode } from '../../../shared/hex-code/hex-code';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-complete-wardrobe',
  imports: [GarmentThumb, HexCode, PageHeader, RouterLink],
  templateUrl: './complete-wardrobe.html',
})
export class CompleteWardrobe {
  private wardrobe = inject(WardrobeService);
  private wada = inject(WadaService);
  protected showNames = inject(SettingsService).showColorNames;

  readonly result = resource({
    loader: async () => {
      const [garments, dictionary] = await Promise.all([this.wardrobe.list(), this.wada.colors()]);
      return { empty: garments.length === 0, suggestions: suggestColors(garments, dictionary) };
    },
  });
}