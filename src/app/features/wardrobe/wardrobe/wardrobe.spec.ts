import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { Wardrobe } from './wardrobe';

describe('Wardrobe', () => {

  it('shows the garments', async () => {
    const garments = [{
      id: '1', name: 'Linen shirt', category: 'top', material: null, archived: false,
      colors: [{ hex: '#FF7A59', weight: 1, source: 'manual' }],
    }];
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: WardrobeService, useValue: { list: async () => garments } }],
    });
    const fixture = TestBed.createComponent(Wardrobe);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Linen shirt');
  });
  
});