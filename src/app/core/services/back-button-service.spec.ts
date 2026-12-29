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
});