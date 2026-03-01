import { Component, input } from '@angular/core';
import { ValorantMap } from '@models/map.model';

@Component({
  selector: 'app-map-card',
  imports: [],
  templateUrl: './map-card.html',
  host: {
    class: 'block',
  },
})
export class MapCard {
  map = input.required<ValorantMap>();
  totalNades = input<number>(0);
}
