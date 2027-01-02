import { Location } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-page-header',
  imports: [Icon],
  templateUrl: './page-header.html',
  host: { class: 'block shrink-0' },
})
export class PageHeader {
  private router = inject(Router);
  private location = inject(Location);

  readonly heading = input('');
  readonly brand = input(false); // logo and name, with the buttons of the page
  readonly back = input(true); // false on the home page

  // The previous page, like the Android back button
  goBack() {
    // The router numbers its navigations: 1 means the app opened on this page
    if ((history.state?.navigationId ?? 1) > 1) this.location.back();
    else this.router.navigateByUrl('/color');
  }
}