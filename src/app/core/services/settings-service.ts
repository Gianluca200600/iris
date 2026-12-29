import { inject, Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { ThemeMode, ThemeService } from './theme-service';

export type ColorFormat = 'hex' | 'rgb';

interface Stored {
  theme: ThemeMode;
  userName: string;
  colorFormat: ColorFormat;
  showColorNames: boolean;
}

const KEY = 'settings';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private theme = inject(ThemeService);

  readonly themeMode = this.theme.mode;
  readonly userName = signal('');
  readonly colorFormat = signal<ColorFormat>('hex');
  readonly showColorNames = signal(true);

  // Resolves once the saved settings have been applied
  readonly ready = this.load();

  async set<K extends keyof Stored>(key: K, value: Stored[K]): Promise<void> {
    await this.ready;
    this.apply({ [key]: value });
    await Preferences.set({
      key: KEY,
      value: JSON.stringify({
        theme: this.themeMode(),
        userName: this.userName(),
        colorFormat: this.colorFormat(),
        showColorNames: this.showColorNames(),
      }),
    });
  }

  private async load() {
    try {
      const { value } = await Preferences.get({ key: KEY });
      if (value) this.apply(JSON.parse(value));
    } catch (error) {
      console.error(error); // keep the defaults
    }
  }

  private apply(settings: Partial<Stored>) {
    if (settings.theme) this.themeMode.set(settings.theme);
    if (settings.userName !== undefined) this.userName.set(settings.userName);
    if (settings.colorFormat) this.colorFormat.set(settings.colorFormat);
    if (settings.showColorNames !== undefined) this.showColorNames.set(settings.showColorNames);
  }
}