import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ValorantMap } from '@models/map.model';

@Component({
  selector: 'app-map-card',
  templateUrl: './map-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class MapCard {
  readonly map = input.required<ValorantMap>();
  readonly count = input<number>();
}
