import {
  afterNextRender, Component, ElementRef, input, output, signal, viewChild,
} from '@angular/core';
import { centerCrop, Crop, cropSide, MAX_ZOOM, transformCrop } from '../../core/photo/crop';
import { BackClose } from '../back-close/back-close';

const OUTPUT_SIZE = 800; // side of the cut photo

// Full screen choice of a square: drag to move, pinch, wheel or slider to zoom
@Component({
  selector: 'app-photo-cropper',
  imports: [BackClose],
  templateUrl: './photo-cropper.html',
})
export class PhotoCropper {
  readonly image = input.required<ImageBitmap>();
  readonly cropped = output<Blob>();
  readonly cancelled = output<void>();

  protected readonly maxZoom = MAX_ZOOM;
  readonly crop = signal<Crop>({ x: 0, y: 0, zoom: 1 });
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly pointers = new Map<number, [number, number]>();

  constructor() {
    afterNextRender(() => {
      this.crop.set(centerCrop(this.image()));
      this.draw(this.canvas().nativeElement);
    });
  }

  protected down(event: PointerEvent) {
    (event.target as Element).setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, this.position(event));
  }

  protected move(event: PointerEvent) {
    if (!this.pointers.has(event.pointerId)) return;
    const before = [...this.pointers.values()];
    this.pointers.set(event.pointerId, this.position(event));
    const after = [...this.pointers.values()];

    // With two fingers their midpoint moves the photo and their distance zooms it
    const factor = after.length > 1 ? distance(after) / (distance(before) || 1) : 1;
    this.update(transformCrop(this.image(), this.crop(), middle(before), middle(after), factor));
  }

  protected up(event: PointerEvent) {
    this.pointers.delete(event.pointerId);
  }

  protected wheel(event: WheelEvent) {
    event.preventDefault();
    this.zoomTo(this.crop().zoom * (event.deltaY < 0 ? 1.1 : 1 / 1.1));
  }

  // Arrows move, for those who use the keyboard
  protected key(event: KeyboardEvent) {
    const step: Record<string, [number, number]> = {
      ArrowLeft: [0.55, 0.5], ArrowRight: [0.45, 0.5], ArrowUp: [0.5, 0.55], ArrowDown: [0.5, 0.45],
    };
    if (!step[event.key]) return;
    event.preventDefault();
    this.update(transformCrop(this.image(), this.crop(), [0.5, 0.5], step[event.key]));
  }

  zoomTo(zoom: number) {
    this.update(transformCrop(
      this.image(), this.crop(), [0.5, 0.5], [0.5, 0.5], zoom / this.crop().zoom));
  }

  confirm() {
    const side = cropSide(this.image(), this.crop());
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.max(1, Math.round(Math.min(OUTPUT_SIZE, side)));
    this.draw(canvas);
    canvas.toBlob((blob) => blob && this.cropped.emit(blob), 'image/jpeg', 0.92);
  }

  private update(crop: Crop) {
    this.crop.set(crop);
    this.draw(this.canvas().nativeElement);
  }

  private draw(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) return;
    const { x, y } = this.crop();
    const side = cropSide(this.image(), this.crop());
    context.fillStyle = '#FFFFFF'; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(
      this.image(), x - side / 2, y - side / 2, side, side, 0, 0, canvas.width, canvas.height);
  }

  private position(event: PointerEvent): [number, number] {
    const box = this.canvas().nativeElement.getBoundingClientRect();
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
  }
}

function middle(points: [number, number][]): [number, number] {
  const [a, b = a] = points;
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

function distance([a, b]: [number, number][]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}