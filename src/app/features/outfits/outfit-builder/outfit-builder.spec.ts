import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { OutfitService } from '../../../core/services/outfit-service';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { OutfitBuilder } from './outfit-builder';

describe('OutfitBuilder', () => {
  it('saves the chosen garments', async () => {
    const create = vi.fn().mockResolvedValue('1');
    const garment = (id: string) => ({
      id, name: id, category: 'top', material: null, archived: false,
      colors: [{ hex: '#FF0000', weight: 1, source: 'manual' }],
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: OutfitService, useValue: { create } },
        { provide: WardrobeService, useValue: { list: async () => [garment('a'), garment('b')] } },
      ],
    });
    const fixture = TestBed.createComponent(OutfitBuilder);
    await fixture.whenStable();
    const builder = fixture.componentInstance;

    builder.name.set(' Office ');
    builder.toggle('a');
    expect(builder.canSave()).toBe(false);
    builder.toggle('b');
    await builder.save(new Event('submit'));
    expect(create).toHaveBeenCalledWith({ name: 'Office', garmentIds: ['a', 'b'] });
  });
});