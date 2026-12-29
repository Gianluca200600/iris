import { effect, Injectable, signal } from '@angular/core';

export type ThemeMode = 'system' | 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  // The switch in the settings page will change this value
  readonly mode = signal<ThemeMode>('system');

  private readonly media = window.matchMedia?.('(prefers-color-scheme: dark)');
  private readonly systemDark = signal(this.media?.matches ?? false);

  constructor() {
    // Follow the device while the mode is 'system'
    this.media?.addEventListener('change', (e) => this.systemDark.set(e.matches));
    effect(() => {
      const dark = this.mode() === 'dark' || (this.mode() === 'system' && this.systemDark());
      document.documentElement.classList.toggle('dark', dark);
    });
  }
}
