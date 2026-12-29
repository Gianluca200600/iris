import { Component, model } from '@angular/core';

@Component({
  selector: 'app-color-wheel',
  templateUrl: './color-wheel.html',
})
export class ColorWheel {

  readonly hue = model.required<number>();
  readonly saturation = model.required<number>();
  readonly value = model.required<number>();

  // Marker position
  protected position(fn: (x: number) => number): number {
    return 50 + 50 * this.saturation() * fn((this.hue() * Math.PI) / 180);
  }
  protected readonly cos = Math.cos;
  protected readonly sin = Math.sin;

  protected start(event: PointerEvent) {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.pick(event);
  }

  protected move(event: PointerEvent) {
    const target = event.currentTarget as HTMLElement;
    if (target.hasPointerCapture(event.pointerId)) this.pick(event);
  }

  // Conversion: cartesian -> polar
  private pick(event: PointerEvent) {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const radius = box.width / 2;
    const x = event.clientX - box.left - radius;
    const y = event.clientY - box.top - radius;
    this.hue.set(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
    this.saturation.set(Math.min(1, Math.hypot(x, y) / radius));
  }
}