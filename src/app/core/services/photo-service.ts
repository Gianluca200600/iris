import { inject, Injectable, signal } from '@angular/core';
import { DominantColor, dominantColors } from '../color/kmeans';
import { CaptureFilesService } from './capture-files-service';

export interface AnalyzedPhoto {
  photo: string; // JPEG data URL, small enough to be stored in the database
  colors: DominantColor[];
}

const PHOTO_SIZE = 800; // longest side of the saved photo
const SAMPLE_SIZE = 100; // longest side of the image used to find the colors

@Injectable({ providedIn: 'root' })
export class PhotoService {
  private captures = inject(CaptureFilesService);

  // Last photo of the color search, kept while the user moves between pages
  readonly searched = signal<AnalyzedPhoto | null>(null);

  // The whole photo, to choose the part to keep
  async open(file: Blob): Promise<ImageBitmap> {
    try {
      return await createImageBitmap(file); // applies the camera orientation
    } finally {
      await this.captures.clear(); // the shot is removed even if the crop is cancelled
    }
  }

  async analyze(file: Blob): Promise<AnalyzedPhoto> {
    try {
      return await this.read(file);
    } finally {
      await this.captures.clear(); // what is needed is now in memory
    }
  }

  private async read(file: Blob): Promise<AnalyzedPhoto> {
    const image = await createImageBitmap(file); // applies the camera orientation
    try {
      const photo = this.draw(image, PHOTO_SIZE).canvas.toDataURL('image/jpeg', 0.8);
      const sample = this.draw(image, SAMPLE_SIZE);
      const { width, height } = sample.canvas;
      const colors = dominantColors(sample.getImageData(0, 0, width, height).data, width, height);
      if (colors.length === 0) throw new Error('No color found in the photo');
      return { photo, colors };
    } finally {
      image.close();
    }
  }

  // Pixels of a saved photo, at the size used to find the colors
  async pixels(photo: string): Promise<ImageData> {
    const image = await createImageBitmap(await (await fetch(photo)).blob());
    try {
      const sample = this.draw(image, SAMPLE_SIZE);
      return sample.getImageData(0, 0, sample.canvas.width, sample.canvas.height);
    } finally {
      image.close();
    }
  }

  // Draws the image scaled down so that its longest side is at most `size`
  private draw(image: ImageBitmap, size: number): CanvasRenderingContext2D {
    const scale = Math.min(1, size / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.fillStyle = '#FFFFFF'; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return context;
  }
}