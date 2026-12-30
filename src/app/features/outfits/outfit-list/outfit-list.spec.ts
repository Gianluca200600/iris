import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OutfitService } from '../../../core/services/outfit-service';
import { OutfitList } from './outfit-list';

describe('OutfitList', () => {
  it('shows a message when there are no outfits', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: OutfitService, useValue: { list: async () => [] } }],
    });
    const fixture = TestBed.createComponent(OutfitList);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('No outfits yet.');
  });
});