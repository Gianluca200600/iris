import { Component, inject, signal } from '@angular/core';
import { authMessage, AuthService } from '../../../core/services/auth-service';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-reset-password',
  imports: [PageHeader],
  templateUrl: './reset-password.html',
})
export class ResetPassword {
  protected auth = inject(AuthService);

  readonly busy = signal(false);
  readonly sent = signal(false);
  readonly error = signal('');

  async submit(event: Event, email: string) {
    event.preventDefault(); // do not reload the page
    this.busy.set(true);
    this.sent.set(false);
    this.error.set('');
    try {
      await this.auth.resetPassword(email.trim());
      this.sent.set(true);
    } catch (error) {
      console.error(error);
      this.error.set(authMessage(error));
    }
    this.busy.set(false);
  }
}