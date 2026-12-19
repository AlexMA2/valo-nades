import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ValorantMap } from '@models/map.model';

@Component({
  selector: 'app-map-card',
  imports: [RouterLink],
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
