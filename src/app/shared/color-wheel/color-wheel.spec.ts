import { TestBed } from '@angular/core/testing';
import { ColorWheel } from './color-wheel';

describe('ColorWheel', () => {
  it('places the marker according to hue and saturation', async () => {
    const fixture = TestBed.createComponent(ColorWheel);
    fixture.componentRef.setInput('hue', 0);
    fixture.componentRef.setInput('saturation', 1);
    fixture.componentRef.setInput('value', 1);
    await fixture.whenStable();
    const marker: HTMLElement = fixture.nativeElement.querySelector('.size-5');
    expect(marker.style.left).toBe('100%');

    const wheel: HTMLElement = fixture.nativeElement.querySelector('[role=application]');
    wheel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(fixture.componentInstance.hue()).toBe(5);
  });
});
