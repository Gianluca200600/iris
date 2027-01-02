import { DestroyRef, Directive, inject, output } from '@angular/core';
import { BackButtonService } from '../../core/services/back-button-service';

// Put on a full screen window: the Android back button closes it instead of leaving the page
@Directive({ selector: '[appBackClose]' })
export class BackClose {
  readonly appBackClose = output<void>();

  constructor() {
    const unregister = inject(BackButtonService).register(() => this.appBackClose.emit());
    inject(DestroyRef).onDestroy(unregister);
  }
}