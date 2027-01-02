import { Location } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { App } from '@capacitor/app';

@Injectable({ providedIn: 'root' })
export class BackButtonService {
  private location = inject(Location);
  // How to close what is open over the page, the last opened at the end
  private readonly overlays: (() => void)[] = [];

  constructor() {
    // The event is only fired by the Android back button or gesture
    App.addListener('backButton', ({ canGoBack }) => this.handle(canGoBack));
  }

  // Until the returned function is called, the back button closes this first
  register(close: () => void): () => void {
    this.overlays.push(close);
    return () => {
      const i = this.overlays.indexOf(close);
      if (i !== -1) this.overlays.splice(i, 1);
    };
  }

  handle(canGoBack: boolean) {
    const close = this.overlays.at(-1);
    if (close) close();
    else if (canGoBack) this.location.back();
    else App.exitApp(); // nothing left to go back to
  }
}