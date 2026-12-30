import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { authMessage, AuthService } from '../../core/services/auth-service';
import { SettingsService } from '../../core/services/settings-service';

@Component({
  selector: 'app-google-button',
  templateUrl: './google-button.html'
})
export class GoogleButton {
  private auth = inject(AuthService);
  private settings = inject(SettingsService);
  private router = inject(Router);

  readonly busy = signal(false);
  readonly error = signal('');

  async login() {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.loginWithGoogle();
      const name = this.auth.user()?.name.split(' ')[0]; // used by the greeting
      if (name && !this.settings.userName()) await this.settings.set('userName', name);
      await this.router.navigateByUrl('/account', { replaceUrl: true });
    } catch (error) {
      console.error(error);
      this.error.set(authMessage(error));
    }
    this.busy.set(false);
  }
}