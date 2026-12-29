import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { GarmentDetail } from './garment-detail';

describe('GarmentDetail', () => {
  it('shows the garment and its color', async () => {
    const garment = {
      id: '1', name: 'Linen shirt', category: 'top', material: 'linen', archived: false,
      colors: [{ hex: '#FF7A59', weight: 1, source: 'manual' }],
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: WardrobeService, useValue: { get: async () => garment } }],
    });
    const fixture = TestBed.createComponent(GarmentDetail);
    fixture.componentRef.setInput('id', '1');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Linen shirt');
    expect(fixture.nativeElement.textContent).toContain('#FF7A59');
  });

  it('shows a message when archiving fails', async () => {
    const garment = {
      id: '1', name: 'Linen shirt', category: 'top', material: null, archived: false,
      colors: [{ hex: '#FF7A59', weight: 1, source: 'manual' }],
    };
    const service = { get: async () => garment, archive: () => Promise.reject(new Error('disk')) };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: WardrobeService, useValue: service }],
    });
    const fixture = TestBed.createComponent(GarmentDetail);
    fixture.componentRef.setInput('id', '1');
    await fixture.whenStable();
    await fixture.componentInstance.toggleArchive(fixture.componentInstance.garment.value()!);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Unable to update the garment.');
  });
});
