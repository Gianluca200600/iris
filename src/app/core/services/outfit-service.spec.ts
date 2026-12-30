import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { DatabaseService } from './database-service';
import { OutfitService } from './outfit-service';
import { WardrobeService } from './wardrobe-service';

describe('OutfitService', () => {
  const database = { transaction: vi.fn(), query: vi.fn() };
  const wardrobe = { list: vi.fn() };
  let outfits: OutfitService;

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: DatabaseService, useValue: database },
        { provide: WardrobeService, useValue: wardrobe },
      ],
    });
    outfits = TestBed.inject(OutfitService);
  });

  it('saves the outfit and its garments in one transaction', async () => {
    const id = await outfits.create({ name: 'Office', garmentIds: ['a', 'b'] });
    const [[statements]] = database.transaction.mock.calls;
    expect(statements.length).toBe(3);
    expect(statements[2].values).toEqual([id, 'b', 1]);
  });

  it('leaves out deleted garments', async () => {
    wardrobe.list.mockImplementation(async (archived: boolean) => (archived ? [] : [{ id: 'a' }]));
    database.query.mockResolvedValue([
      { id: '1', name: 'Office', garment_id: 'a' },
      { id: '1', name: 'Office', garment_id: 'deleted' },
    ]);
    const [outfit] = await outfits.list();
    expect(outfit.garments.map((g) => g.id)).toEqual(['a']);
  });
});