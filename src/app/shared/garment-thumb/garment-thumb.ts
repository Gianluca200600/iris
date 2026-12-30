import { Component, input } from '@angular/core';
import { Garment } from '../../core/models/garment';

@Component({
  selector: 'app-garment-thumb',
  templateUrl: './garment-thumb.html',
  host: { class: 'block aspect-square' },
})
export class GarmentThumb {
  readonly garment = input.required<Garment>();
}