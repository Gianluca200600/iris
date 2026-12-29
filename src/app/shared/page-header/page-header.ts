import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.html',
  host: { class: 'block shrink-0' },
})
export class PageHeader {
  private router = inject(Router);

  readonly heading = input.required<string>();
  readonly back = input(true); // false on the home page

  goHome() {
    this.router.navigateByUrl('/color');
  }
}
