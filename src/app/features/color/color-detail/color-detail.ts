import { Component, computed, inject, input, resource } from '@angular/core';
import { WadaService } from '../../../core/services/wada-service';

@Component({
  selector: 'app-color-detail',
  templateUrl: './color-detail.html',
})
export class ColorDetail {

  // Services
  private wada = inject(WadaService);

  readonly hex = input.required<string>();
  readonly color = computed(() => `#${this.hex().toUpperCase()}`);

  readonly result = resource({

    params: () => this.color(),
    
    loader: async ({ params }) => {
      
      const [{ color, distance }] = await this.wada.nearest(params, 1);
      
      const combinations = await Promise.all(
        color.combinations.map(async (id) => ({
          id,
          colors: await this.wada.combination(id),
        })),
      );
      return { anchor: color, distance, combinations };

    }

  });
}