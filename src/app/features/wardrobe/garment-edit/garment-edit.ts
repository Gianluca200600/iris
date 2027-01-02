import { Location } from '@angular/common';
import { TitleCasePipe } from '@angular/common';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { addColor, removeColor, replaceColor, sameColor } from '../../../core/color/edit-colors';
import { dropShades, moveShades, shares } from '../../../core/color/shares';
import { hexToHsv } from '../../../core/color/golden';
import { hsvToHex } from '../../../core/color/hsv';
import { CATEGORIES, Category, GarmentColor, MATERIALS, Material, Shade } from '../../../core/models/garment';
import { ColorService } from '../../../core/services/color-service';
import { PhotoService } from '../../../core/services/photo-service';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { BackClose } from '../../../shared/back-close/back-close';
import { ColorScore } from '../../../shared/color-score/color-score';
import { ColorWheel } from '../../../shared/color-wheel/color-wheel';
import { Eyedropper } from '../../../shared/eyedropper/eyedropper';
import { HexCode } from '../../../shared/hex-code/hex-code';
import { PageHeader } from '../../../shared/page-header/page-header';
import { PhotoCropper } from '../../../shared/photo-cropper/photo-cropper';

@Component({
  selector: 'app-garment-edit',
  imports: [BackClose, ColorScore, ColorWheel, Eyedropper, HexCode, PageHeader, PhotoCropper, TitleCasePipe],
  templateUrl: './garment-edit.html',
})
export class GarmentEdit implements OnInit {
  private wardrobe = inject(WardrobeService);
  private router = inject(Router);
  private location = inject(Location);
  private picked = inject(ColorService);
  private photos = inject(PhotoService);

  // From the `wardrobe/:id/edit` route, undefined for a new garment
  readonly id = input<string>();

  readonly categories = CATEGORIES;
  readonly materials = MATERIALS;

  readonly name = signal('');
  readonly category = signal<Category>('top');
  readonly material = signal<Material | null>(null);

  // A new garment starts from the color selected on the home page
  readonly hue = signal(this.picked.hue());
  readonly saturation = signal(this.picked.saturation());
  readonly value = signal(this.picked.value());
  readonly hex = computed(() => hsvToHex(this.hue(), this.saturation(), this.value()));

  // Colors read from a photo; when empty the color wheel is used
  readonly colors = signal<GarmentColor[]>([]);
  // undefined: not changed, null: removed
  readonly photo = signal<string | null | undefined>(undefined);
  readonly analyzing = signal(false);
  readonly cropping = signal<ImageBitmap | null>(null); // photo waiting to be cut

  // Index of the color being picked on the photo, 'new' to add one, null when closed
  readonly picking = signal<number | 'new' | null>(null);
  readonly history = signal<{ colors: GarmentColor[]; shades: Shade[] }[]>([]);
  private shades: Shade[] = [];
  readonly notice = signal('');
  readonly hexes = computed(() => this.colors().map((c) => c.hex));

  readonly busy = signal(false);
  readonly error = signal('');

  async ngOnInit() {
    const id = this.id();
    if (!id) return;
    this.busy.set(true); // no saving before the garment is loaded
    let garment;
    try {
      garment = await this.wardrobe.get(id);
    } catch (error) {
      console.error(error);
      this.error.set('Unable to load the garment.');
      return; // saving stays disabled
    }
    if (!garment) {
      await this.router.navigateByUrl('/wardrobe');
      return;
    }
    this.name.set(garment.name);
    this.category.set(garment.category);
    this.material.set(garment.material);
    this.photo.set(garment.photo);
    this.shades = garment.shades ?? [];
    this.setWheel(garment.colors[0].hex);
    if (garment.photo || garment.colors.length > 1) this.colors.set(garment.colors);
    this.busy.set(false);
  }

  async addPhoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ''; // allow choosing the same file again
    if (!file) return;
    await this.read(async () => this.cropping.set(await this.photos.open(file)));
  }

  async usePhoto(square: Blob) {
    this.cancelCrop();
    await this.read(async () => {
      const { photo, colors } = await this.photos.analyze(square);
      this.resetEditing();
      this.photo.set(photo);
      this.colors.set(colors.map((c) => ({ ...c, source: 'auto' as const })));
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

  startPicking(target: number | 'new') {
    this.notice.set('');
    this.picking.set(target);
  }

  async pick(hex: string) {
    const target = this.picking();
    const colors = this.colors();
    if (target === null) return;
    this.picking.set(null);
    this.notice.set('');

    if (target === 'new') {
      const existing = sameColor(colors, hex);
      if (existing !== -1) {
        this.notice.set(`${colors[existing].hex} is already in the list.`);
        return;
      }
      await this.change(addColor(colors, hex), dropShades(this.shades, hex));
      return;
    }

    const old = colors[target].hex;
    const result = replaceColor(colors, target, hex);
    let shades = moveShades(dropShades(this.shades, hex), old, result.mergedInto ?? hex);
    if (result.mergedInto) {
      shades = [...shades, { hex: old, of: result.mergedInto }];
      this.notice.set(`Merged with ${result.mergedInto}.`);
    }
    await this.change(result.colors, shades);
  }

  async removeColor(index: number) {
    const colors = this.colors();
    if (colors.length < 2) return;
    this.notice.set('');
    this.picking.set(null);
    const old = colors[index].hex;
    await this.change(removeColor(colors, index),
      [...moveShades(this.shades, old, null), { hex: old, of: null }]);
  }

  undo() {
    const previous = this.history().at(-1);
    if (!previous) return;
    this.colors.set(previous.colors);
    this.shades = previous.shades;
    this.history.update((h) => h.slice(0, -1));
    this.picking.set(null);
    this.notice.set('');
  }

  // Applies a change, then measures the percentages again on the photo
  private async change(colors: GarmentColor[], shades: Shade[]) {
    this.history.update((h) => [...h, { colors: this.colors(), shades: this.shades }]);
    this.colors.set(colors);
    this.shades = shades;

    const photo = this.photo();
    if (!photo) return; // without a photo the estimated percentages stay
    this.analyzing.set(true);
    try {
      const { data, width, height } = await this.photos.pixels(photo);
      const weights = shares(data, width, height, colors.map((c) => c.hex), shades);
      // Skip if something else changed in the meantime
      if (weights && this.colors() === colors) {
        this.colors.set(colors
          .map((c, i) => ({ ...c, weight: weights[i] }))
          .sort((a, b) => b.weight - a.weight));
      }
    } catch (error) {
      console.error(error);
      this.error.set('Unable to update the colors.');
    }
    this.analyzing.set(false);
  }

  private resetEditing() {
    this.picking.set(null);
    this.history.set([]);
    this.shades = [];
    this.notice.set('');
  }

  useWheel() {
    this.setWheel(this.colors()[0].hex);
    this.resetEditing();
    this.colors.set([]);
  }

  removePhoto() {
    this.picking.set(null);
    this.photo.set(null);
  }

  private setWheel(hex: string) {
    const { h, s, v } = hexToHsv(hex);
    this.hue.set(h);
    this.saturation.set(s);
    this.value.set(v);
  }

  async save(event: Event) {
    event.preventDefault(); // do not reload the page
    const name = this.name().trim();
    if (!name || this.busy() || this.analyzing()) return;
    this.busy.set(true);
    this.error.set('');

    const draft = {
      name,
      category: this.category(),
      material: this.material(),
      colors: this.colors().length
        ? this.colors()
        : [{ hex: this.hex(), weight: 1, source: 'manual' as const }],
      photo: this.photo(),
      shades: this.shades,
    };
    try {
      const id = this.id();
      await (id ? this.wardrobe.update(id, draft) : this.wardrobe.create(draft));
      this.location.back();
    } catch (error) {
      console.error(error);
      this.error.set('Unable to save the garment.');
      this.busy.set(false);
    }
  }
}