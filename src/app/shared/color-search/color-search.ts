import {
  afterNextRender, Component, computed, ElementRef, inject, input, output, resource, signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { parseHex, parseRgb } from '../../core/color/parse';
import { WadaService } from '../../core/services/wada-service';
import { Icon } from '../icon/icon';

export type SearchMode = 'name' | 'hex' | 'rgb';

// Full screen search of a color by its Wada name, HEX code or RGB values
@Component({
  selector: 'app-color-search',
  imports: [Icon],
  templateUrl: './color-search.html',
})
export class ColorSearch {
  private wada = inject(WadaService);
  private router = inject(Router);

  readonly mode = input.required<SearchMode>();
  readonly closed = output<void>();

  readonly name = signal('');
  readonly code = signal('');
  readonly rgb = signal(['', '', '']);

  protected readonly channels = [
    { label: 'Red', example: '255' },
    { label: 'Green', example: '121' },
    { label: 'Blue', example: '87' },
  ];

  private readonly colors = resource({ loader: () => this.wada.colors() });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    // Ready to type
    afterNextRender(() => host.nativeElement.querySelector('input')?.focus());
  }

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

  // A tap outside the search closes it. It must not return false, which
  // would cancel the default action of the clicks inside, like sending the form
  protected backdrop(event: Event): void {
    if (event.target === event.currentTarget) this.closed.emit();
  }

  submit(event: Event) {
    event.preventDefault(); // do not reload the page
    const hex = this.typed();
    if (hex) this.open(hex);
  }

  open(hex: string) {
    // The search is replaced, so that going back leads to the home page
    return this.router.navigate(['/color', hex.slice(1)], { replaceUrl: true });
  }
}