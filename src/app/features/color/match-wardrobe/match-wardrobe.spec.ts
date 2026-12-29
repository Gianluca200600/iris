import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { MatchWardrobe } from './match-wardrobe';

describe('MatchWardrobe', () => {

  it('says when the wardrobe is empty', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: WardrobeService, useValue: { list: async () => [] } }],
    });
    const fixture = TestBed.createComponent(MatchWardrobe);
    fixture.componentRef.setInput('hex', 'ff7a59');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Your wardrobe is empty.');
  });
  
});