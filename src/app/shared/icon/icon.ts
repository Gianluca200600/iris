import { Component, input } from '@angular/core';

export type IconName =
  | 'palette' | 'hanger' | 'gear' | 'user' | 'rgb' | 'image' | 'camera'
  | 'search' | 'close' | 'back' | 'chevron' | 'eyedropper' | 'save' | 'new-photo';

// Solid icons of the app; they take the color of the text around them
@Component({
  selector: 'app-icon',
  templateUrl: './icon.html',
  host: { class: 'inline-flex shrink-0' },
})
export class Icon {
  readonly name = input.required<IconName>();
}