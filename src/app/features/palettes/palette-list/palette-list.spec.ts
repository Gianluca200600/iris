import { TestBed } from '@angular/core/testing';
import { PaletteService } from '../../../core/services/palette-service';
import { PaletteList } from './palette-list';

describe('PaletteList', () => {

  it('shows the saved palettes', async () => {
    const palettes = [{ id: '1', name: 'Wada 6', colors: ['#f48067', '#051230'] }];
    TestBed.configureTestingModule({
      providers: [{ provide: PaletteService, useValue: { list: async () => palettes } }],
    });
    const fixture = TestBed.createComponent(PaletteList);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Wada 6');
  });
  
});