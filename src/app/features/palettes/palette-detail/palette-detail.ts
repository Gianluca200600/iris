import { Component, inject, input, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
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
  private router = inject(Router);

  // From the `palettes/:id` route
  readonly id = input.required<string>();
  readonly renamed = signal(false);
  readonly confirming = signal(false);

  readonly palette = resource({
    params: () => this.id(),
    loader: ({ params }) => this.service.get(params),
  });

  async rename(event: Event, name: string) {
    event.preventDefault(); // do not reload the page
    if (!name.trim()) return;
    await this.service.rename(this.id(), name.trim());
    this.renamed.set(true);
  }

  async remove() {
    await this.service.remove(this.id());
    await this.router.navigateByUrl('/palettes');
  }
}