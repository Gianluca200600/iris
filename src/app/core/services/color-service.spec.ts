import { TestBed } from '@angular/core/testing';
import { ColorService } from './color-service';
import { WadaService } from './wada-service';

describe('ColorService', () => {
  let service: ColorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ColorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('selects exactly any color of the dictionary', async () => {
    for (const { hex } of await TestBed.inject(WadaService).colors()) {
      service.select(hex);
      expect(service.hex()).toBe(hex.toUpperCase());
    }
  });
});