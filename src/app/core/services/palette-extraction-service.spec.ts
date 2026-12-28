import { TestBed } from '@angular/core/testing';
import { PaletteExtractionService } from './palette-extraction-service';

describe('PaletteExtractionService', () => {
  let service: PaletteExtractionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PaletteExtractionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
