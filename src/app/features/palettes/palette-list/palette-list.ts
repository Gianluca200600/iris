import { RouterLink } from '@angular/router';
import { Component, inject, resource } from '@angular/core';
import { PaletteService } from '../../../core/services/palette-service';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-palette-list',
  imports: [PageHeader, RouterLink],
  templateUrl: './palette-list.html',
})
export class PaletteList {

  private service = inject(PaletteService);
  readonly palettes = resource({ loader: () => this.service.list() });

}