import {
  afterNextRender, Component, computed, ElementRef, input, output, viewChild,
} from '@angular/core';
import { closeness, LEVELS } from '../../core/color/closeness';
import { BackClose } from '../back-close/back-close';
import { Icon } from '../icon/icon';

// Explains the distance between a color and the closest Wada color
@Component({
  selector: 'app-distance-info',
  imports: [BackClose, Icon],
  templateUrl: './distance-info.html',
})
export class DistanceInfo {
  readonly distance = input.required<number>();
  readonly from = input.required<string>(); // the two colors compared
  readonly to = input.required<string>();
  readonly closed = output<void>();

  protected readonly levels = LEVELS;
  readonly current = computed(() => closeness(this.distance()));
  private readonly close = viewChild.required<ElementRef<HTMLButtonElement>>('close');

  constructor() {
    afterNextRender(() => this.close().nativeElement.focus());
  }

  // A tap outside closes. It must not return false, which would cancel the clicks inside
  protected backdrop(event: Event): void {
    if (event.target === event.currentTarget) this.closed.emit();
  }
}