import { afterNextRender, Component, ElementRef, input, output, signal, viewChild } from '@angular/core';

const RADIUS = 2; // the color is the median of a 5 x 5 square
const LOUPE_PIXELS = 15; // side of the square shown in the lens

@Component({
  selector: 'app-eyedropper',
  templateUrl: './eyedropper.html',
})
export class Eyedropper {
  readonly src = input.required<string>();
  readonly picked = output<string>();

  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('photo');
  private loupe = viewChild.required<ElementRef<HTMLCanvasElement>>('loupe');

  // Point under the finger, in pixels of the photo
  private x = 0;
  private y = 0;
  private dragging = false;

  // Position of the lens, as percentages of the photo; null when hidden
  readonly lens = signal<{ left: number; top: number; below: boolean } | null>(null);
  readonly color = signal('');

  constructor() {
    afterNextRender(() => this.load());
  }

  private load() {
    const image = new Image();
    image.onload = () => {
      const canvas = this.canvas().nativeElement;
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext('2d', { willReadFrequently: true })!.drawImage(image, 0, 0);
      [this.x, this.y] = [Math.floor(image.width / 2), Math.floor(image.height / 2)];
    };
    image.src = this.src();
  }

  start(event: PointerEvent) {
    this.dragging = true;
    this.canvas().nativeElement.setPointerCapture(event.pointerId);
    this.move(event);
  }

  move(event: PointerEvent) {
    if (!this.dragging) return;
    const canvas = this.canvas().nativeElement;
    const box = canvas.getBoundingClientRect();
    this.show(
      ((event.clientX - box.left) / box.width) * canvas.width,
      ((event.clientY - box.top) / box.height) * canvas.height,
    );
  }

  // Releasing the finger chooses the color
  end() {
    if (!this.dragging) return;
    this.dragging = false;
    this.confirm();
  }

  cancel() {
    this.dragging = false;
    this.lens.set(null);
  }

  // Arrow keys move the point, Enter chooses it
  key(event: KeyboardEvent) {
    const step = event.shiftKey ? 20 : 4;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
    };
    if (moves[event.key]) {
      this.show(this.x + moves[event.key][0], this.y + moves[event.key][1]);
    } else if (event.key === 'Enter') {
      this.confirm();
    } else return;
    event.preventDefault();
  }

  private confirm() {
    this.show(this.x, this.y);
    this.lens.set(null);
    const color = this.color();
    // Wait for the touch to finish: if the picker closed at once, the tap could
    // also click whatever is underneath
    if (color) setTimeout(() => this.picked.emit(color), 50);
  }

  private show(x: number, y: number) {
    const canvas = this.canvas().nativeElement;
    this.x = Math.floor(Math.min(canvas.width - 1, Math.max(0, x)));
    this.y = Math.floor(Math.min(canvas.height - 1, Math.max(0, y)));
    this.color.set(this.sample());

    const top = (this.y / canvas.height) * 100;
    // Above the finger, or below it near the top edge
    this.lens.set({ left: (this.x / canvas.width) * 100, top, below: top < 35 });
    this.magnify();
  }

  // Median of each channel, to ignore noise and reflections
  private sample(): string {
    const canvas = this.canvas().nativeElement;
    const left = Math.max(0, this.x - RADIUS), top = Math.max(0, this.y - RADIUS);
    const { data } = canvas.getContext('2d')!.getImageData(
      left, top,
      Math.min(canvas.width, this.x + RADIUS + 1) - left,
      Math.min(canvas.height, this.y + RADIUS + 1) - top,
    );
    const channels = [0, 1, 2].map((c) => {
      const values = Array.from({ length: data.length / 4 }, (_, i) => data[4 * i + c])
        .sort((a, b) => a - b);
      return values[Math.floor(values.length / 2)].toString(16).padStart(2, '0');
    });
    return `#${channels.join('')}`.toUpperCase();
  }

  private magnify() {
    const loupe = this.loupe().nativeElement;
    const context = loupe.getContext('2d')!;
    context.imageSmoothingEnabled = false; // show the single pixels
    context.clearRect(0, 0, loupe.width, loupe.height);
    const half = Math.floor(LOUPE_PIXELS / 2);
    context.drawImage(this.canvas().nativeElement, this.x - half, this.y - half,
      LOUPE_PIXELS, LOUPE_PIXELS, 0, 0, loupe.width, loupe.height);
    // Outline of the sampled square, visible on light and dark colors
    const cell = loupe.width / LOUPE_PIXELS;
    const start = (half - RADIUS) * cell, side = (2 * RADIUS + 1) * cell;
    for (const [color, inset] of [['#000000', 0], ['#FFFFFF', 2]] as const) {
      context.strokeStyle = color;
      context.lineWidth = 2;
      context.strokeRect(start + inset, start + inset, side - 2 * inset, side - 2 * inset);
    }
  }
}