import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { BackupService } from './backup-service';
import { DatabaseService } from './database-service';

describe('BackupService', () => {
  const database = { transaction: vi.fn(), query: vi.fn() };
  let backup: BackupService;

  const file = JSON.stringify({
    app: 'iris', format: 1, garment: [], garment_color: [],
    palette: [{ id: '1', name: 'Sunset', created_at: 1, updated_at: 1 }],
    palette_color: [{ palette_id: '1', position: 0, hex: '#FF7A59' }],
  });

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: DatabaseService, useValue: database }],
    });
    backup = TestBed.inject(BackupService);
  });

  it('adds the missing items', async () => {
    database.query.mockResolvedValue([]);
    expect(await backup.import(file)).toBe(1);
    expect(database.transaction.mock.calls[0][0].length).toBe(2);
  });

  it('does not overwrite existing items', async () => {
    database.query.mockResolvedValue([{ id: '1', deleted_at: null }]);
    expect(await backup.import(file)).toBe(0);
    expect(database.transaction).not.toHaveBeenCalled();
  });

  it('rejects other files', async () => {
    await expect(backup.import('{"app":"other"}')).rejects.toThrow('Invalid backup file');
    await expect(backup.import('not json')).rejects.toThrow('Invalid backup file');
  });

  it('brings back a deleted item without removing it first', async () => {
    database.query.mockResolvedValue([{ id: '1', deleted_at: 5 }]);
    await backup.import(file);
    const statements = database.transaction.mock.calls[0][0].map((s: { statement: string }) => s.statement);
    expect(statements.join()).toContain('UPDATE palette');
    expect(statements.join()).not.toContain('DELETE FROM palette WHERE');
  });
});