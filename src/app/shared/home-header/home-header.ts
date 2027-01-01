import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-home-header',
  imports: [Icon, RouterLink],
  templateUrl: './home-header.html',
  host: { class: 'block shrink-0' },
})
export class HomeHeader {
  protected readonly links = [
    { path: '/palettes', label: 'Palettes', icon: 'palette' },
    { path: '/wardrobe', label: 'Wardrobe', icon: 'hanger' },
    { path: '/settings', label: 'Settings', icon: 'gear' },
  ] as const;
}