import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { authMessage, AuthService } from '../../../core/services/auth-service';
import { SettingsService } from '../../../core/services/settings-service';
import { GoogleButton } from '../../../shared/google-button/google-button';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-register',
  imports: [GoogleButton, PageHeader, RouterLink],
  templateUrl: './register.html',
})
export class Register {
  protected auth = inject(AuthService);
  private settings = inject(SettingsService);
  private router = inject(Router);

  readonly busy = signal(false);
  readonly error = signal('');

  async submit(event: Event, name: string, email: string, password: string, repeated: string) {
    event.preventDefault(); // do not reload the page
    this.error.set('');
    if (password !== repeated) {
      this.error.set('The two passwords are different.');
      return;
    }
    this.busy.set(true);
    try {
      await this.auth.register(name.trim(), email.trim(), password);
      await this.settings.set('userName', name.trim()); // used by the greeting
      await this.router.navigateByUrl('/account', { replaceUrl: true });
    } catch (error) {
      console.error(error);
      this.error.set(authMessage(error));
    }
    this.busy.set(false);
  }
}