import { MAP_LIST } from '@constants/maps';
import { Component } from '@angular/core';
import { MapCard } from './map-card/map-card';

@Component({
  selector: 'app-home',
  imports: [MapCard],
  templateUrl: './home.html',
})
export class Home {
  MAP_LIST = MAP_LIST;
}
