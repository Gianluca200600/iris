import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { parseHex, parseRgb } from '../../core/color/parse';
import { WadaService } from '../../core/services/wada-service';

export type SearchMode = 'name' | 'hex' | 'rgb';

// Search a color by its Wada name, HEX code or RGB values
@Component({
  selector: 'app-color-search',
  templateUrl: './color-search.html',
})
export class ColorSearch {
  private wada = inject(WadaService);
  private router = inject(Router);

  readonly mode = input.required<SearchMode>();

  readonly name = signal('');
  readonly code = signal('');
  readonly rgb = signal(['', '', '']);

  protected readonly channels = ['R', 'G', 'B'];

  private readonly colors = resource({ loader: () => this.wada.colors() });

  // With an empty field all the names are listed, in alphabetical order
  readonly matches = computed(() => {
    if (!this.colors.hasValue()) return [];
    const text = this.name().trim().toLowerCase();
    return this.colors.value()
      .filter((c) => c.name.toLowerCase().includes(text))
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  // The color written in the HEX or RGB fields, null while it is not valid
  readonly typed = computed(() => {
    const [r, g, b] = this.rgb();
    return this.mode() === 'hex' ? parseHex(this.code()) : parseRgb(r, g, b);
  });

  protected setChannel(index: number, value: string) {
    this.rgb.update((rgb) => rgb.map((old, i) => (i === index ? value : old)));
  }

  submit(event: Event) {
    event.preventDefault(); // do not reload the page
    const hex = this.typed();
    if (hex) this.open(hex);
  }

  open(hex: string) {
    return this.router.navigate(['/color', hex.slice(1)]);
  }
}