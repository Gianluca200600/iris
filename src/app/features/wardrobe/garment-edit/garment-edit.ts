import { Location } from '@angular/common';
import { TitleCasePipe } from '@angular/common';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { hexToHsv } from '../../../core/color/golden';
import { hsvToHex } from '../../../core/color/hsv';
import { CATEGORIES, Category, GarmentColor, MATERIALS, Material } from '../../../core/models/garment';
import { ColorService } from '../../../core/services/color-service';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { ColorWheel } from '../../../shared/color-wheel/color-wheel';
import { HexCode } from '../../../shared/hex-code/hex-code';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-garment-edit',
  imports: [ColorWheel, HexCode, PageHeader, TitleCasePipe],
  templateUrl: './garment-edit.html',
})
export class GarmentEdit implements OnInit {
  private wardrobe = inject(WardrobeService);
  private router = inject(Router);
  private location = inject(Location);
  private picked = inject(ColorService);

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

  readonly busy = signal(false);
  readonly error = signal('');
  private otherColors: GarmentColor[] = [];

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
    const [main, ...others] = garment.colors;
    const { h, s, v } = hexToHsv(main.hex);
    this.name.set(garment.name);
    this.category.set(garment.category);
    this.material.set(garment.material);
    this.hue.set(h);
    this.saturation.set(s);
    this.value.set(v);
    this.otherColors = others;
    this.busy.set(false);
  }

  async save(event: Event) {
    event.preventDefault(); // do not reload the page
    const name = this.name().trim();
    if (!name || this.busy()) return;
    this.busy.set(true);
    this.error.set('');

    const draft = {
      name,
      category: this.category(),
      material: this.material(),
      colors: [
        { hex: this.hex(), weight: 1, source: 'manual' as const },
        ...this.otherColors,
      ],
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