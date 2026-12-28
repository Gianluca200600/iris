import { TestBed } from '@angular/core/testing';
import { WadaService } from './wada-service';

describe('WadaService', () => {
  let service: WadaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WadaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
