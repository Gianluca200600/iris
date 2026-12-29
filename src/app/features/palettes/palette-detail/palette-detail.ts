import { Location } from '@angular/common';
import { Component, inject, input, resource, signal } from '@angular/core';
import { PaletteService } from '../../../core/services/palette-service';
import { HexCode } from '../../../shared/hex-code/hex-code';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-palette-detail',
  imports: [HexCode, PageHeader],
  templateUrl: './palette-detail.html',
})
export class PaletteDetail {
  private service = inject(PaletteService);
  private location = inject(Location);

  // From the `palettes/:id` route
  readonly id = input.required<string>();
  readonly renamed = signal(false);
  readonly confirming = signal(false);
  readonly error = signal('');

  readonly palette = resource({
    params: () => this.id(),
    loader: ({ params }) => this.service.get(params),
  });

  async rename(event: Event, name: string) {
    event.preventDefault(); // do not reload the page
    if (!name.trim()) return;
    await this.run('Unable to rename the palette.', async () => {
      await this.service.rename(this.id(), name.trim());
      this.renamed.set(true);
    });
  }

  async remove() {
    await this.run('Unable to delete the palette.', async () => {
      await this.service.remove(this.id());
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