import { CanMatchFn, Routes } from '@angular/router';
import { MapEnum } from '@models/map.model';
import { Home } from './home/home';
import { MapDetails } from './map-details/map-details';

const MAP_IDS = new Set<string>(Object.values(MapEnum));

/** Only match `:mapId` for known maps, so unknown paths fall through to `**`. */
const isKnownMap: CanMatchFn = (_route, segments) => MAP_IDS.has(segments[0]?.path ?? '');

export const routes: Routes = [
  { path: '', component: Home },
  { path: ':mapId', component: MapDetails, canMatch: [isKnownMap] },
  {
    path: 'submit-nade/:mapId',
    loadComponent: () => import('./features/submit-nade/submit-nade').then((m) => m.SubmitNade),
  },
  { path: '**', redirectTo: '' },
];
