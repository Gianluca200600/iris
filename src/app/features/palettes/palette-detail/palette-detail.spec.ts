import { TestBed } from '@angular/core/testing';
import { PaletteService } from '../../../core/services/palette-service';
import { PaletteDetail } from './palette-detail';

describe('PaletteDetail', () => {

  it('shows the name and the HEX codes', async () => {
    const palette = { id: '1', name: 'Wada 6', colors: ['#f48067', '#051230'] };
    TestBed.configureTestingModule({
      providers: [{ provide: PaletteService, useValue: { get: async () => palette } }],
    });
    const fixture = TestBed.createComponent(PaletteDetail);
    fixture.componentRef.setInput('id', '1');
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('input')?.value).toBe('Wada 6');
    expect(element.textContent).toContain('#F48067');
  });
  
});