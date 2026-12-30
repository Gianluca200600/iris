import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { outfitScore } from '../../../core/color/outfit-score';
import { OutfitService } from '../../../core/services/outfit-service';
import { WadaService } from '../../../core/services/wada-service';
import { GarmentThumb } from '../../../shared/garment-thumb/garment-thumb';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-outfit-list',
  imports: [GarmentThumb, PageHeader, RouterLink],
  templateUrl: './outfit-list.html',
})
export class OutfitList {
  private service = inject(OutfitService);
  private wada = inject(WadaService);

  readonly outfits = resource({
    loader: async () => {
      const [outfits, dictionary] = await Promise.all([this.service.list(), this.wada.colors()]);
      return outfits.map((o) => ({ ...o, score: outfitScore(o.garments, dictionary)?.score }));
    },
  });
}