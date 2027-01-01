import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bottom-nav.html',
})
export class BottomNav {
  private router = inject(Router);

  readonly tabs = [
    { path: '/color', label: 'Color' },
    { path: '/wardrobe', label: 'Wardrobe' },
    { path: '/outfits', label: 'Outfits' },
    { path: '/palettes', label: 'Palettes' },
  ];

  // The home page has its own bar, with the color searches
  protected readonly home = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects.split('?')[0] === '/color'),
    ),
    { initialValue: this.router.url.split('?')[0] === '/color' },
  );
}