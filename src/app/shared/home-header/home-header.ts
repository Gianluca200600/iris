import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SettingsService } from '../../core/services/settings-service';

@Component({
  selector: 'app-home-header',
  templateUrl: './home-header.html',
  host: { class: 'block shrink-0' },
})
export class HomeHeader {
  private router = inject(Router);

  // Will come from the account once login is available
  readonly userName = inject(SettingsService).userName;
  readonly greeting = computed(() => (this.userName() ? `Hello, ${this.userName()}` : 'Hello!'));

  openSettings() {
    this.router.navigateByUrl('/settings');
  }
}