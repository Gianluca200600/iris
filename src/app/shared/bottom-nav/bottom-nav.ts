import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bottom-nav.html',
})
export class BottomNav {

  readonly tabs = [
    { path: '/color', label: 'Color' },
    { path: '/wardrobe', label: 'Wardrobe' },
    { path: '/outfits', label: 'Outfits' },
    { path: '/palettes', label: 'Palettes' },
  ];

}