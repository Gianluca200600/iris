import { Component, computed, inject, input, signal } from '@angular/core';
import { Clipboard } from '@capacitor/clipboard';
import { hexToRgb } from '../../core/color/conversions';
import { SettingsService } from '../../core/services/settings-service';

@Component({
  selector: 'app-hex-code',
  templateUrl: './hex-code.html',
})
export class HexCode {
  readonly hex = input.required<string>();
  readonly copied = signal(false);
  readonly failed = signal(false);
  private settings = inject(SettingsService);

  // The text shown and copied, in the format chosen in the settings
  readonly text = computed(() => {
    if (this.settings.colorFormat() === 'hex') return this.hex();
    const channels = hexToRgb(this.hex()).map((v) => Math.round(v * 255));
    return `rgb(${channels.join(', ')})`;
  });
  // RGB is shown without "rgb()" to fit narrow screens, but copied in full
  readonly label = computed(() => this.text().replace(/^rgb\((.*)\)$/, '$1'));
  private timer?: ReturnType<typeof setTimeout>;

  async copy() {
    this.failed.set(false);
    try {
      await Clipboard.write({ string: this.text() });
    } catch (error) {
      console.error(error);
      this.failed.set(true);
      return;
    }
    // Show the confirmation for a moment
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 1500);
  }
}