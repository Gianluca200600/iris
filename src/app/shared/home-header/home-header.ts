import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home-header',
  templateUrl: './home-header.html',
  host: { class: 'sticky top-0 z-10 block' },
})
export class HomeHeader {
  private router = inject(Router);

  // Will come from the account once login is available
  readonly userName = signal<string | null>(null);
  readonly greeting = computed(() => (this.userName() ? `Hello, ${this.userName()}` : 'Hello!'));

  openSettings() {
    this.router.navigateByUrl('/settings');
  }
}
