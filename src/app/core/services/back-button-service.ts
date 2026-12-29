import { Location } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { App } from '@capacitor/app';

@Injectable({ providedIn: 'root' })
export class BackButtonService {
  private location = inject(Location);

  constructor() {
    // The event is only fired by the Android back button or gesture
    App.addListener('backButton', ({ canGoBack }) => this.handle(canGoBack));
  }

  handle(canGoBack: boolean) {
    if (canGoBack) this.location.back();
    else App.exitApp(); // nothing left to go back to
  }
}