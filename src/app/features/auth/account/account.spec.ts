import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../../../core/services/auth-service';
import { BackupService } from '../../../core/services/backup-service';
import { SyncService } from '../../../core/services/sync-service';
import { Account } from './account';

describe('Account', () => {
  it('deletes the local data only when asked', async () => {
    const auth = { logout: async () => {}, user: () => null };
    const sync = { sync: async () => true, status: () => 'idle', lastSync: () => null };
    const backup = { deleteAll: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'settings', children: [] }]),
        { provide: AuthService, useValue: auth },
        { provide: BackupService, useValue: backup },
        { provide: SyncService, useValue: sync },
      ],
    });
    const component = TestBed.createComponent(Account).componentInstance;
    await component.logout(false);
    expect(backup.deleteAll).not.toHaveBeenCalled();
    await component.logout(true);
    expect(backup.deleteAll).toHaveBeenCalled();
  });
});