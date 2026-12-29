import { Component, model } from '@angular/core';

@Component({
  selector: 'app-color-wheel',
  templateUrl: './color-wheel.html',
})
export class ColorWheel {
  readonly hue = model.required<number>();
  readonly saturation = model.required<number>();
  readonly value = model.required<number>();

  /** Marker position, in percent of the wheel size. */
  protected position(fn: (x: number) => number): number {
    return 50 + 50 * this.saturation() * fn((this.hue() * Math.PI) / 180);
  }
  protected readonly cos = Math.cos;
  protected readonly sin = Math.sin;

  // Left and right change the hue, up and down the saturation
  protected key(event: KeyboardEvent) {
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05],
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault(); // do not scroll the page
    this.hue.set((this.hue() + step[0] + 360) % 360);
    this.saturation.set(Math.min(1, Math.max(0, this.saturation() + step[1])));
  }

  protected start(event: PointerEvent) {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.pick(event);
  }

  protected move(event: PointerEvent) {
    const target = event.currentTarget as HTMLElement;
    if (target.hasPointerCapture(event.pointerId)) this.pick(event);
  }

  /** Cartesian to polar: the angle is the hue, the radius the saturation. */
  private pick(event: PointerEvent) {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const radius = box.width / 2;
    const x = event.clientX - box.left - radius;
    const y = event.clientY - box.top - radius;
    this.hue.set(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
    this.saturation.set(Math.min(1, Math.hypot(x, y) / radius));
  }
}
