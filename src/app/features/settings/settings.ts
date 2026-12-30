import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth-service';
import { BackupService } from '../../core/services/backup-service';
import { SettingsService } from '../../core/services/settings-service';
import { PageHeader } from '../../shared/page-header/page-header';

@Component({
  selector: 'app-settings',
  imports: [PageHeader, RouterLink],
  templateUrl: './settings.html',
})
export class Settings {
  private backup = inject(BackupService);
  protected settings = inject(SettingsService);
  protected auth = inject(AuthService);

  readonly version = '0.1.0';
  readonly themes = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ] as const;
  readonly formats = [
    { value: 'hex', label: 'HEX' },
    { value: 'rgb', label: 'RGB' },
  ] as const;

  readonly message = signal('');
  readonly error = signal('');
  readonly confirming = signal(false);
  readonly busy = signal(false);

  exportData() {
    return this.run('Unable to export your data.', async () => {
      await this.backup.export();
      return '';
    });
  }

  async importData(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ''; // allow choosing the same file again
    if (!file) return;
    await this.run('Unable to import this file.', async () => {
      const added = await this.backup.import(await file.text());
      return `Items added: ${added}`;
    });
  }

  deleteData() {
    return this.run('Unable to delete your data.', async () => {
      // With an account, the data is deleted there too
      if (this.auth.user()) await this.backup.markAllDeleted();
      else await this.backup.deleteAll();
      this.confirming.set(false);
      return 'All data deleted.';
    });
  }

  private async run(failure: string, action: () => Promise<string>) {
    this.message.set('');
    this.error.set('');
    this.busy.set(true);
    try {
      this.message.set(await action());
    } catch (error) {
      console.error(error);
      this.error.set(failure);
    }
    this.busy.set(false);
  }
}