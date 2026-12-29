import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-wardrobe',
  imports: [PageHeader, RouterLink],
  templateUrl: './wardrobe.html',
})
export class Wardrobe {
  private service = inject(WardrobeService);
  readonly garments = resource({ loader: () => this.service.list() });
}
