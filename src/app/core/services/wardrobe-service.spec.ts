import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { GarmentDraft } from '../models/garment';
import { DatabaseService } from './database-service';
import { WardrobeService } from './wardrobe-service';

describe('WardrobeService', () => {
  const database = { transaction: vi.fn(), query: vi.fn() };
  let wardrobe: WardrobeService;

  const draft: GarmentDraft = {
    name: 'Linen shirt',
    category: 'top',
    material: 'linen',
    colors: [{ hex: '#ff7a59', weight: 1, source: 'manual' }],
  };

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: DatabaseService, useValue: database }],
    });
    wardrobe = TestBed.inject(WardrobeService);
  });

  it('saves the garment and its colors in one transaction', async () => {
    const id = await wardrobe.create(draft);
    expect(database.transaction).toHaveBeenCalledTimes(1);
    const [[statements]] = database.transaction.mock.calls;
    expect(statements.length).toBe(2);
    expect(statements[1].values.slice(0, 3)).toEqual([id, 0, '#FF7A59']);
  });

  it('rejects a garment without colors', async () => {
    await expect(wardrobe.create({ ...draft, colors: [] })).rejects.toThrow();
    expect(database.transaction).not.toHaveBeenCalled();
  });

  it('saves the photo with the garment', async () => {
    await wardrobe.create({ ...draft, photo: 'data:image/jpeg;base64,AA' });
    const [[statements]] = database.transaction.mock.calls;
    expect(statements.at(-1).statement).toContain('INSERT INTO garment_photo');
  });

  it('groups the colors of each garment', async () => {
    const row = { id: '1', name: 'Shirt', category: 'top', material: null, archived_at: null, weight: 0.5, source: 'auto' };
    database.query.mockResolvedValue([{ ...row, hex: '#FFFFFF' }, { ...row, hex: '#000000' }]);
    const [garment, ...others] = await wardrobe.list();
    expect(others.length).toBe(0);
    expect(garment.colors.map((c) => c.hex)).toEqual(['#FFFFFF', '#000000']);
  });
});