import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { MAP_LIST } from '@constants/maps';
import { MapEnum } from '@models/map.model';
import { MapFilters } from './map-filters/map-filters';
import { MapNades } from './map-nades/map-nades';
import { NadesFacade } from './nades.facade';

const MOBILE_BREAKPOINT = '(max-width: 1023px)';

@Component({
  selector: 'app-map-details',
  imports: [MapFilters, MapNades, NzDrawerModule, NzButtonModule, NzIconModule],
  templateUrl: './map-details.html',
  providers: [NadesFacade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex-1 flex flex-col min-h-0 w-full',
  },
})
export class MapDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breakpointObserver = inject(BreakpointObserver);

  protected readonly isMobile = toSignal(this.breakpointObserver.observe([MOBILE_BREAKPOINT]), {
    initialValue: { matches: false, breakpoints: {} },
  });

  protected readonly drawerVisible = signal(false);

  // Using toSignal to naturally listen to route param mapId changes
  private readonly mapParam = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  protected readonly selectedMapName = computed(() => this.mapParam()?.get('mapId') || 'Icebox');

  protected readonly selectedMap = computed(() => {
    const id = this.selectedMapName().toLowerCase();
    return (
      MAP_LIST.find((m) => m.id.toLowerCase() === id || m.name.toLowerCase() === id) ||
      MAP_LIST[0] // fallback
    );
  });

  protected onMapChange(mapId: MapEnum): void {
    // MapFilters emits on every filter change, so only navigate when the map really changed.
    // Map ids are already lowercase slugs.
    if (!mapId || mapId === this.selectedMap().id) return;
    this.drawerVisible.set(false);
    this.router.navigate(['/', mapId]);
  }

  protected onSubmitNade(): void {
    this.router.navigate(['/submit-nade', this.selectedMap().id]);
  }
}
