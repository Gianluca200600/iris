import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ColorPicker } from './color-picker';

describe('ColorPicker', () => {

  it('links to the details of the selected color', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ColorPicker);
    await fixture.whenStable();
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('href')).toBe('/color/FF7A59');
  });
  
});
