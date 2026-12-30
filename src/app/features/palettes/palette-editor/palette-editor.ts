import { Location } from '@angular/common';
import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { hexToHsv } from '../../../core/color/golden';
import { hsvToHex } from '../../../core/color/hsv';
import { ColorService } from '../../../core/services/color-service';
import { PaletteService } from '../../../core/services/palette-service';
import { ColorWheel } from '../../../shared/color-wheel/color-wheel';
import { HexCode } from '../../../shared/hex-code/hex-code';
import { PageHeader } from '../../../shared/page-header/page-header';

interface Hsv { h: number; s: number; v: number; }

export const MIN_COLORS = 2;
export const MAX_COLORS = 6;

@Component({
  selector: 'app-palette-editor',
  imports: [ColorWheel, HexCode, PageHeader],
  templateUrl: './palette-editor.html',
})
export class PaletteEditor implements OnInit {
  private palettes = inject(PaletteService);
  private router = inject(Router);
  private location = inject(Location);
  private picked = inject(ColorService);

  // Optional starting colors from the query, such as ?colors=FF0000-00FF00
  readonly colors = input<string>();

  readonly min = MIN_COLORS;
  readonly max = MAX_COLORS;
  readonly name = signal('');
  readonly list = signal<Hsv[]>([]);
  readonly selected = signal(0);
  readonly current = computed(() => this.list()[this.selected()]);
  readonly hexes = computed(() => this.list().map((c) => hsvToHex(c.h, c.s, c.v)));
  readonly busy = signal(false);
  readonly error = signal('');

  ngOnInit() {
    const given = (this.colors() ?? '').split('-')
      .filter((hex) => /^[0-9a-f]{6}$/i.test(hex))
      .slice(0, MAX_COLORS)
      .map((hex) => hexToHsv(`#${hex}`));
    const start = { h: this.picked.hue(), s: this.picked.saturation(), v: this.picked.value() };
    const list = given.length ? given : [start];
    while (list.length < MIN_COLORS) list.push(this.rotate(list[0]));
    this.list.set(list);
  }

  change(part: Partial<Hsv>) {
    this.list.update((list) =>
      list.map((c, i) => (i === this.selected() ? { ...c, ...part } : c)));
  }

  // Ignored until the text is a complete HEX code
  type(text: string) {
    const hex = text.trim().replace(/^#/, '');
    if (/^[0-9a-f]{6}$/i.test(hex)) this.change(hexToHsv(`#${hex}`));
  }

  add() {
    if (this.list().length >= MAX_COLORS) return;
    this.list.update((list) => [...list, this.rotate(list[list.length - 1])]);
    this.selected.set(this.list().length - 1);
  }

  remove() {
    if (this.list().length <= MIN_COLORS) return;
    this.list.update((list) => list.filter((_, i) => i !== this.selected()));
    this.selected.update((i) => Math.min(i, this.list().length - 1));
  }

  async save(event: Event) {
    event.preventDefault(); // do not reload the page
    const name = this.name().trim();
    if (!name || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.palettes.create(name, this.hexes());
      // Without starting colors the editor was opened from the list
      if (this.colors()) await this.router.navigateByUrl('/palettes', { replaceUrl: true });
      else this.location.back();
    } catch (error) {
      console.error(error);
      this.error.set('Unable to save the palette.');
      this.busy.set(false);
    }
  }

  // A new color starts a golden angle away from another one
  private rotate({ h, s, v }: Hsv): Hsv {
    return { h: (h + 137.5) % 360, s, v };
  }
}