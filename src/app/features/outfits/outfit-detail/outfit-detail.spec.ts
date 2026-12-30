import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OutfitService } from '../../../core/services/outfit-service';
import { OutfitDetail } from './outfit-detail';

describe('OutfitDetail', () => {
  it('tells when the outfit does not exist', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: OutfitService, useValue: { get: async () => undefined } }],
    });
    const fixture = TestBed.createComponent(OutfitDetail);
    fixture.componentRef.setInput('id', 'missing');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Outfit not found.');
  });
});