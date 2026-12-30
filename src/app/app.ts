import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BackButtonService } from './core/services/back-button-service';
import { SettingsService } from './core/services/settings-service';
import { SyncService } from './core/services/sync-service';
import { BottomNav } from './shared/bottom-nav/bottom-nav';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BottomNav],
  templateUrl: './app.html',
})
export class App {

  protected settings = inject(SettingsService);
  protected backButton = inject(BackButtonService);

  constructor() {
    inject(SyncService).start();
  }
  
}