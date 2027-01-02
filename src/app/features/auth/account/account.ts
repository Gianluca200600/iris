import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { authMessage, AuthService } from '../../../core/services/auth-service';
import { BackupService } from '../../../core/services/backup-service';
import { PhotoKeyService } from '../../../core/services/photo-key-service';
import { SyncService } from '../../../core/services/sync-service';
import { PageHeader } from '../../../shared/page-header/page-header';
import { PhotoSync } from '../../../shared/photo-sync/photo-sync';

@Component({
  selector: 'app-account',
  imports: [DatePipe, PageHeader, PhotoSync],
  templateUrl: './account.html',
})
export class Account {
  protected auth = inject(AuthService);
  private backup = inject(BackupService);
  protected sync = inject(SyncService);
  private photoKeys = inject(PhotoKeyService);
  private router = inject(Router);

  // Which confirmation is open
  readonly asking = signal<'logout' | 'delete' | null>(null);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly error = signal('');

  async logout(deleteData: boolean) {
    await this.run(async () => {
      // Nothing is deleted before it is safe in the account
      if (deleteData && !(await this.sync.sync())) {
        this.error.set('Sync failed, so the data was not deleted. Check your connection.');
        return;
      }
      // The photo key does not stay on the device after leaving the account
      const uid = this.auth.user()?.uid;
      if (uid) await this.photoKeys.forget(uid);
      await this.auth.logout();
      if (deleteData) await this.backup.deleteAll();
      await this.router.navigateByUrl('/settings', { replaceUrl: true });
    });
  }

  async resend() {
    await this.run(async () => {
      await this.auth.sendVerification();
      this.message.set('Email sent.');
    });
  }

  async deleteAccount(event: Event) {
    event.preventDefault(); // do not reload the page
    // Empty for Google accounts, which have no password field
    const form = event.target as HTMLFormElement | null;
    const password = (form?.elements?.namedItem('password') as HTMLInputElement | null)?.value ?? '';
    await this.run(async () => {
      const uid = this.auth.user()!.uid;
      await this.auth.deleteAccount(password, () => this.sync.forget(uid));
      await this.photoKeys.forget(uid);
      await this.router.navigateByUrl('/settings', { replaceUrl: true });
    });
  }

  private async run(action: () => Promise<void>) {
    this.busy.set(true);
    this.message.set('');
    this.error.set('');
    try {
      await action();
    } catch (error) {
      console.error(error);
      this.error.set(authMessage(error));
    }
    this.busy.set(false);
  }
}