import { BreakpointObserver } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { MAP_LIST } from '@constants/maps';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { MapFilters } from './map-filters/map-filters';
import { MapNades } from './map-nades/map-nades';

@Component({
  selector: 'app-map-details',
  standalone: true,
  imports: [CommonModule, MapFilters, MapNades, NzDrawerModule, NzButtonModule, NzIconModule],
  templateUrl: './map-details.html',
  host: {
    class: 'flex-1 flex flex-col min-h-0 w-full',
  },
})
export class MapDetails {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private breakpointObserver = inject(BreakpointObserver);

  isMobile = toSignal(
    this.breakpointObserver.observe(['(max-width: 1023px)']).pipe((result) => result),
    {
      initialValue: { matches: false, breakpoints: {} },
    },
  );

  drawerVisible = signal(false);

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
    if (!newMapName || newMapName === this.selectedMapName()) return;
    // Make sure we route to a lowercase slug
    const mapObj = MAP_LIST.find((m) => m.name === newMapName);
    console.log('🚀 ~ MapDetails ~ onMapChange ~ mapObj:', mapObj);
    const slug = mapObj ? mapObj.id : newMapName.toLowerCase();
    this.drawerVisible.set(false);
    this.router.navigate(['/', slug]);
  }

  onSubmitNade(): void {
    const mapId = this.selectedMap().id;
    console.log('🚀 ~ MapDetails ~ onSubmitNade ~ mapId:', mapId);
    this.router.navigate(['/submit-nade', mapId]);
  }
}
