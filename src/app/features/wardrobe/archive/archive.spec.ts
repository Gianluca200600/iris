import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { Archive } from './archive';

describe('Archive', () => {
  it('shows a message when empty', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: WardrobeService, useValue: { list: async () => [] } }],
    });
    const fixture = TestBed.createComponent(Archive);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('The archive is empty.');
  });
});