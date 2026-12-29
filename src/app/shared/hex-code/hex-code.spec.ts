import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { SettingsService } from '../../core/services/settings-service';
import { HexCode } from './hex-code';

describe('HexCode', () => {
  it('copies the code on click', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    const fixture = TestBed.createComponent(HexCode);
    fixture.componentRef.setInput('hex', '#FF7A59');
    await fixture.whenStable();
    fixture.nativeElement.querySelector('button').click();

    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith('#FF7A59'));
    await vi.waitFor(() => expect(fixture.nativeElement.textContent).toContain('Copied!'));
  });

  it('can show the code as RGB', async () => {
    TestBed.inject(SettingsService).colorFormat.set('rgb');
    const fixture = TestBed.createComponent(HexCode);
    fixture.componentRef.setInput('hex', '#FF7A59');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('255, 122, 89');
  });
});