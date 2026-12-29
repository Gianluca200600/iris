import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { hexToLab } from '../../../core/color/conversions';
import { match } from '../../../core/color/matching';
import { WadaService } from '../../../core/services/wada-service';
import { WardrobeService } from '../../../core/services/wardrobe-service';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-match-wardrobe',
  imports: [PageHeader, RouterLink],
  templateUrl: './match-wardrobe.html',
})
export class MatchWardrobe {
  private wada = inject(WadaService);
  private wardrobe = inject(WardrobeService);

  // From the `match/:hex` route, without the leading #
  readonly hex = input.required<string>();
  readonly color = computed(() => `#${this.hex().toUpperCase()}`);

  readonly result = resource({
    params: () => this.color(),
    loader: async ({ params }) => {
      const [{ color: anchor }] = await this.wada.nearest(params, 1);
      const garments = await this.wardrobe.list();
      // Only the main color of each garment counts
      const candidates = garments.map((g) => ({ item: g, lab: hexToLab(g.colors[0].hex) }));

      const combinations = await Promise.all(
        anchor.combinations.map(async (id) => {
          const colors = await this.wada.combination(id);
          const { slots, score } = match(colors.map((c) => c.lab), candidates);
          return {
            id,
            score,
            covered: slots.filter(Boolean).length,
            slots: colors.map((c, i) => ({ color: c, garment: slots[i] })),
          };
        }),
      );
      return {
        anchor,
        empty: garments.length === 0,
        combinations: combinations.filter((c) => c.covered > 0).sort((a, b) => b.score - a.score),
      };
    },
  });
}
