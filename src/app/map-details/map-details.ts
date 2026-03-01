import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { MAP_LIST } from '@constants/maps';
import { MapFilters } from './map-filters/map-filters';
import { MapNades } from './map-nades/map-nades';

@Component({
  selector: 'app-map-details',
  standalone: true,
  imports: [CommonModule, MapFilters, MapNades],
  templateUrl: './map-details.html',
  host: {
    class: 'flex-1 flex flex-col min-h-0 w-full',
  },
})
export class MapDetails {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Using toSignal to naturally listen to route param mapId changes
  mapParam = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  selectedMapName = computed(() => this.mapParam()?.get('mapId') || 'Icebox');

  selectedMap = computed(() => {
    const id = this.selectedMapName();
    return (
      MAP_LIST.find(
        (m) => m.id.toLowerCase() === id.toLowerCase() || m.name.toLowerCase() === id.toLowerCase(),
      ) || MAP_LIST[0]
    ); // fallback
  });

  onMapChange(newMapName: string) {
    // Make sure we route to a lowercase slug
    const mapObj = MAP_LIST.find((m) => m.name === newMapName);
    console.log('🚀 ~ MapDetails ~ onMapChange ~ mapObj:', mapObj);
    const slug = mapObj ? mapObj.id : newMapName.toLowerCase();
    this.router.navigate(['/', slug]);
  }
}
