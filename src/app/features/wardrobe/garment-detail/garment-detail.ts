import { Location } from '@angular/common';
import { Component, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Garment } from '../../../core/models/garment';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { ColorScore } from '../../../shared/color-score/color-score';
import { HexCode } from '../../../shared/hex-code/hex-code';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-garment-detail',
  imports: [ColorScore, HexCode, PageHeader, RouterLink],
  templateUrl: './garment-detail.html',
})
export class GarmentDetail {
  private wardrobe = inject(WardrobeService);
  private location = inject(Location);

  // From the `wardrobe/:id` route
  readonly id = input.required<string>();
  readonly confirming = signal(false);
  readonly error = signal('');

  readonly garment = resource({
    params: () => this.id(),
    loader: ({ params }) => this.wardrobe.get(params),
  });

  hexesOf(garment: Garment): string[] {
    return garment.colors.map((c) => c.hex);
  }

  async toggleArchive(garment: Garment) {
    await this.run('Unable to update the garment.', async () => {
      await (garment.archived
        ? this.wardrobe.restore(garment.id)
        : this.wardrobe.archive(garment.id));
      this.garment.reload();
    });
  }

  async remove() {
    await this.run('Unable to delete the garment.', async () => {
      await this.wardrobe.remove(this.id());
      this.location.back();
    });
  }

  // Shows the message if the action fails
  private async run(message: string, action: () => Promise<void>) {
    this.error.set('');
    try {
      await action();
    } catch (error) {
      console.error(error);
      this.error.set(message);
    }
  }
}