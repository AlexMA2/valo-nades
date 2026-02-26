import { Routes } from '@angular/router';
import { Home } from './home/home';
import { MapDetails } from './map-details/map-details';

export const routes: Routes = [
  { path: '', component: Home },
  { path: ':mapId', component: MapDetails },
  { path: '**', redirectTo: '' },
];
