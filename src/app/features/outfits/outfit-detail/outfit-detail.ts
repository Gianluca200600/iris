import { Location } from '@angular/common';
import { Component, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OutfitService } from '../../../core/services/outfit-service';
import { GarmentThumb } from '../../../shared/garment-thumb/garment-thumb';
import { OutfitScoreCard } from '../../../shared/outfit-score-card/outfit-score-card';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-outfit-detail',
  imports: [GarmentThumb, OutfitScoreCard, PageHeader, RouterLink],
  templateUrl: './outfit-detail.html',
})
export class OutfitDetail {
  private service = inject(OutfitService);
  private location = inject(Location);

  // From the `outfits/:id` route
  readonly id = input.required<string>();
  readonly confirming = signal(false);
  readonly error = signal('');

  readonly outfit = resource({
    params: () => this.id(),
    loader: ({ params }) => this.service.get(params),
  });

  async remove() {
    this.error.set('');
    try {
      await this.service.remove(this.id());
      this.location.back();
    } catch (error) {
      console.error(error);
      this.error.set('Unable to delete the outfit.');
    }
  }
}