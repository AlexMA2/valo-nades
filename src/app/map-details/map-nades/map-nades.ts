import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValorantMap } from '@models/map.model';

@Component({
  selector: 'app-map-nades',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './map-nades.html',
})
export class MapNades {
  currentMap = input.required<ValorantMap>();
}
