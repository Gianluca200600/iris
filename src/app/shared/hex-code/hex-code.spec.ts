import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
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
  
});