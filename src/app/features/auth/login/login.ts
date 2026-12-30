import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { authMessage, AuthService } from '../../../core/services/auth-service';
import { GoogleButton } from '../../../shared/google-button/google-button';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-login',
  imports: [GoogleButton, PageHeader, RouterLink],
  templateUrl: './login.html',
})
export class Login {
  protected auth = inject(AuthService);
  private router = inject(Router);

  readonly busy = signal(false);
  readonly error = signal('');

  async submit(event: Event, email: string, password: string) {
    event.preventDefault(); // do not reload the page
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.login(email.trim(), password);
      await this.router.navigateByUrl('/account', { replaceUrl: true });
    } catch (error) {
      console.error(error);
      this.error.set(authMessage(error));
    }
    this.busy.set(false);
  }
}