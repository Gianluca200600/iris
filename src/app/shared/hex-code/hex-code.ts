import { Component, input, signal } from '@angular/core';
import { Clipboard } from '@capacitor/clipboard';

@Component({
  selector: 'app-hex-code',
  templateUrl: './hex-code.html',
})
export class HexCode {
  readonly hex = input.required<string>();
  readonly copied = signal(false);
  readonly failed = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  async copy() {
    this.failed.set(false);
    try {
      await Clipboard.write({ string: this.hex() });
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
