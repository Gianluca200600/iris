import { TestBed } from '@angular/core/testing';
import { SettingsService } from './settings-service';

describe('SettingsService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('keeps the settings after a restart', async () => {
    const first = TestBed.inject(SettingsService);
    await first.set('userName', 'Alex');
    await first.set('colorFormat', 'rgb');

    TestBed.resetTestingModule();
    const second = TestBed.inject(SettingsService);
    await second.ready;
    expect(second.userName()).toBe('Alex');
    expect(second.colorFormat()).toBe('rgb');
  });
});