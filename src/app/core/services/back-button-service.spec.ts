import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { BackButtonService } from './back-button-service';

describe('BackButtonService', () => {
  it('goes to the previous page', () => {
    const back = vi.fn();
    TestBed.configureTestingModule({ providers: [{ provide: Location, useValue: { back } }] });
    TestBed.inject(BackButtonService).handle(true);
    expect(back).toHaveBeenCalled();
  });

  it('closes what is open over the page before leaving it', () => {
    const back = vi.fn();
    const close = vi.fn();
    TestBed.configureTestingModule({ providers: [{ provide: Location, useValue: { back } }] });
    const service = TestBed.inject(BackButtonService);
    const unregister = service.register(close);

    service.handle(true);
    expect(close).toHaveBeenCalled();
    expect(back).not.toHaveBeenCalled();

    unregister();
    service.handle(true);
    expect(back).toHaveBeenCalled();
  });
});