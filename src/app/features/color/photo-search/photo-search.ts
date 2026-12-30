import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PhotoService } from '../../../core/services/photo-service';
import { Eyedropper } from '../../../shared/eyedropper/eyedropper';
import { HexCode } from '../../../shared/hex-code/hex-code';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-photo-search',
  imports: [Eyedropper, HexCode, PageHeader, RouterLink],
  templateUrl: './photo-search.html',
})
export class PhotoSearch {
  private photos = inject(PhotoService);
  private router = inject(Router);

  readonly result = this.photos.searched;
  readonly analyzing = signal(false);
  readonly picking = signal(false);
  readonly error = signal('');

  async addPhoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ''; // allow choosing the same file again
    if (!file) return;
    this.analyzing.set(true);
    this.error.set('');
    try {
      this.result.set(await this.photos.analyze(file));
    } catch (error) {
      console.error(error);
      this.error.set('Unable to read this photo.');
    }
    this.analyzing.set(false);
  }

  open(hex: string) {
    this.picking.set(false);
    this.router.navigate(['/color', hex.slice(1)]);
  }

  // The colors in the format read by the palette editor
  paletteQuery() {
    return { colors: this.result()!.colors.map((c) => c.hex.slice(1)).join('-') };
  }
}