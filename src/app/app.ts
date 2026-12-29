import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme-service';
import { BottomNav } from './shared/bottom-nav/bottom-nav';
import { BackButtonService } from './core/services/back-button-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, BottomNav],
  templateUrl: './app.html',
})
export class App {

  protected theme = inject(ThemeService);
  protected backButton = inject(BackButtonService);

}
