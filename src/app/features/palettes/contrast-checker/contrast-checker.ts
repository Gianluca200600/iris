import { Component, computed, signal } from '@angular/core';
import { contrastRatio, LEVELS } from '../../../core/color/contrast';
import { HexCode } from '../../../shared/hex-code/hex-code';
import { PageHeader } from '../../../shared/page-header/page-header';

@Component({
  selector: 'app-contrast-checker',
  imports: [HexCode, PageHeader],
  templateUrl: './contrast-checker.html',
})
export class ContrastChecker {
  readonly text = signal('#1C2A1B');
  readonly background = signal('#FBF8EA');
  readonly ratio = computed(() => contrastRatio(this.text(), this.background()));
  readonly levels = computed(() =>
    LEVELS.map((level) => ({ ...level, passed: this.ratio() >= level.minimum })));
  // Rounded down, so that a failing pair never looks like a passing one
  readonly shown = computed(() => (Math.floor(this.ratio() * 100) / 100).toFixed(2));

  // Ignored until the value is a complete HEX code
  set(target: 'text' | 'background', value: string) {
    const hex = value.trim().replace(/^#/, '');
    if (/^[0-9a-f]{6}$/i.test(hex)) this[target].set(`#${hex.toUpperCase()}`);
  }

  swap() {
    const text = this.text();
    this.text.set(this.background());
    this.background.set(text);
  }
}