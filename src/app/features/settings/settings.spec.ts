import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { BackupService } from '../../core/services/backup-service';
import { Settings } from './settings';

describe('Settings', () => {
  it('shows a message when the import fails', async () => {
    const backup = { import: () => Promise.reject(new Error('bad file')) };
    TestBed.configureTestingModule({ providers: [{ provide: BackupService, useValue: backup }] });
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Settings);
    await fixture.whenStable();

    const input = { files: [{ text: async () => '' }], value: '' } as unknown as HTMLInputElement;
    await fixture.componentInstance.importData(input);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Unable to import this file.');
  });
});