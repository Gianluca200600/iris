import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { GarmentEdit } from './garment-edit';

describe('GarmentEdit', () => {
  it('saves a new garment with the selected color', async () => {
    const create = vi.fn().mockResolvedValue('1');
    TestBed.configureTestingModule({
      providers: [{ provide: WardrobeService, useValue: { create } }],
    });
    const fixture = TestBed.createComponent(GarmentEdit);
    await fixture.whenStable();

    fixture.componentInstance.name.set('  Linen shirt ');
    await fixture.componentInstance.save(new Event('submit'));

    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Linen shirt',
      colors: [{ hex: '#FF7A59', weight: 1, source: 'manual' }],
    }));
  });
});