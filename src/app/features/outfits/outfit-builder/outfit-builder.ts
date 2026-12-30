import { Location } from '@angular/common';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CATEGORIES, Garment } from '../../../core/models/garment';
import { OutfitService } from '../../../core/services/outfit-service';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { GarmentThumb } from '../../../shared/garment-thumb/garment-thumb';
import { OutfitScoreCard } from '../../../shared/outfit-score-card/outfit-score-card';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-outfit-builder',
  imports: [GarmentThumb, OutfitScoreCard, PageHeader, RouterLink],
  templateUrl: './outfit-builder.html',
})
export class OutfitBuilder implements OnInit {
  private outfits = inject(OutfitService);
  private wardrobe = inject(WardrobeService);
  private router = inject(Router);
  private location = inject(Location);

  // From the `outfits/:id/edit` route, undefined for a new outfit
  readonly id = input<string>();

  readonly name = signal('');
  readonly garments = signal<Garment[]>([]); // what can be chosen
  readonly selectedIds = signal<string[]>([]);
  readonly selected = computed(() =>
    this.selectedIds().flatMap((id) => this.garments().filter((g) => g.id === id)),
  );

  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly error = signal('');

  async ngOnInit() {
    try {
      const id = this.id();
      const outfit = id ? await this.outfits.get(id) : undefined;
      if (id && !outfit) {
        await this.router.navigateByUrl('/outfits');
        return;
      }
      const active = await this.wardrobe.list();
      // Archived garments are offered only if the outfit already has them
      const archived = outfit?.garments.filter((g) => g.archived) ?? [];
      this.garments.set([...active, ...archived].sort(
        (a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category)));
      if (outfit) {
        this.name.set(outfit.name);
        this.selectedIds.set(outfit.garments.map((g) => g.id));
      }
      this.loading.set(false);
    } catch (error) {
      console.error(error);
      this.error.set('Unable to load your wardrobe.');
    }
  }

  toggle(id: string) {
    this.selectedIds.update((ids) =>
      ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]);
  }

  canSave(): boolean {
    return !!this.name().trim() && this.selected().length >= 2 && !this.busy() && !this.loading();
  }

  async save(event: Event) {
    event.preventDefault(); // do not reload the page
    if (!this.canSave()) return;
    this.busy.set(true);
    this.error.set('');
    const draft = { name: this.name().trim(), garmentIds: this.selected().map((g) => g.id) };
    try {
      const id = this.id();
      await (id ? this.outfits.update(id, draft) : this.outfits.create(draft));
      this.location.back();
    } catch (error) {
      console.error(error);
      this.error.set('Unable to save the outfit.');
      this.busy.set(false);
    }
  }
}