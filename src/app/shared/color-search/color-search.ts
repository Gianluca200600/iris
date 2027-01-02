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

  // Keeps the digits and moves to the next empty field when this one is complete
  protected typeChannel(index: number, event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '').slice(0, 3);
    // A space, comma or dot closes a short value, such as 12
    const separator = /\d[ ,.]$/.test(input.value);
    input.value = value;
    this.rgb.update((rgb) => rgb.map((old, i) => (i === index ? value : old)));

    if ((event as InputEvent).inputType?.startsWith('delete')) return;
    // Complete: no other digit would give a value up to 255
    const full = value !== '' && (value.length === 3 || value === '0' || Number(value) * 10 > 255);
    if (full || separator) this.focusNextEmpty(input, index);
  }

  // After blue it starts again from red
  private focusNextEmpty(input: HTMLInputElement, index: number) {
    const inputs = input.form!.querySelectorAll<HTMLInputElement>('input[data-channel]');
    const next = [1, 2].map((step) => (index + step) % 3).find((i) => this.rgb()[i] === '');
    if (next !== undefined) inputs[next].focus();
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