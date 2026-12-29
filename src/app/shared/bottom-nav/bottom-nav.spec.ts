import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BottomNav } from './bottom-nav';

describe('BottomNav', () => {

  it('shows the four tabs', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(BottomNav);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('a').length).toBe(4);
  });
  
});