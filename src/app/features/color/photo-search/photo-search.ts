import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PhotoService } from '../../../core/services/photo-service';
import { BackClose } from '../../../shared/back-close/back-close';
import { ColorCard } from '../../../shared/color-card/color-card';
import { Eyedropper } from '../../../shared/eyedropper/eyedropper';
import { Icon } from '../../../shared/icon/icon';
import { PageHeader } from '../../../shared/page-header/page-header';
import { PhotoCropper } from '../../../shared/photo-cropper/photo-cropper';

@Component({
  selector: 'app-photo-search',
  imports: [BackClose, ColorCard, Eyedropper, Icon, PageHeader, PhotoCropper, RouterLink],
  templateUrl: './photo-search.html',
})
export class PhotoSearch {
  private photos = inject(PhotoService);

  readonly result = this.photos.searched;
  readonly analyzing = signal(false);
  readonly picking = signal(false);
  readonly cropping = signal<ImageBitmap | null>(null); // photo waiting to be cut
  readonly error = signal('');

  // The tapped swatch, or the color taken with the eyedropper
  private readonly chosen = signal<string | null>(null);
  readonly selected = computed(() => this.chosen() ?? this.result()?.colors[0].hex ?? '');

  async addPhoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ''; // allow choosing the same file again
    if (!file) return;
    await this.read(async () => this.cropping.set(await this.photos.open(file)));
  }

  async usePhoto(square: Blob) {
    this.cancelCrop();
    await this.read(async () => {
      this.result.set(await this.photos.analyze(square));
      this.chosen.set(null);
    });
  }

  cancelCrop() {
    this.cropping()?.close(); // frees the memory of the whole photo
    this.cropping.set(null);
  }

  private async read(action: () => Promise<void>) {
    this.analyzing.set(true);
    this.error.set('');
    try {
      await action();
    } catch (error) {
      console.error(error);
      this.error.set('Unable to read this photo.');
    }
    this.analyzing.set(false);
  }

  select(hex: string) {
    this.picking.set(false);
    this.chosen.set(hex);
  }

  // Back to the choice between camera and gallery
  clear() {
    this.result.set(null);
    this.chosen.set(null);
  }

  // The colors in the format read by the palette editor
  paletteQuery() {
    return { colors: this.result()!.colors.map((c) => c.hex.slice(1)).join('-') };
  }
}