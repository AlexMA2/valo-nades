import { BreakpointObserver } from '@angular/cdk/layout';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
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
  private readonly facade = inject(NadesFacade);

  protected readonly isMobile = toSignal(this.breakpointObserver.observe([MOBILE_BREAKPOINT]), {
    initialValue: { matches: false, breakpoints: {} },
  });

  protected readonly drawerVisible = signal(false);
  protected readonly sidebarCollapsed = signal(false);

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

  constructor() {
    // `?agent=Sova&ability=2` brings back the last lineups after a reload or from a bookmark.
    const query = this.route.snapshot.queryParamMap;
    this.facade.restoreSelection(query.get('agent'), query.get('ability'));

    effect(() => {
      const agent = this.facade.selectedAgent();
      const ability = this.facade.selectedAbility();
      untracked(() =>
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { agent, ability },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        }),
      );
    });

    // On mobile the filters hide the map: close them as soon as there is something to show.
    effect(() => {
      if (this.facade.selectedAbility()) {
        untracked(() => this.drawerVisible.set(false));
      }
    });
  }

  protected onMapChange(mapId: MapEnum): void {
    // MapFilters emits on every filter change, so only navigate when the map really changed.
    // Map ids are already lowercase slugs.
    if (!mapId || mapId === this.selectedMap().id) return;
    this.drawerVisible.set(false);
    // Keep the agent and skill: the same agent is usually played on the next map too.
    this.router.navigate(['/', mapId], { queryParamsHandling: 'preserve' });
  }

  protected onSubmitNade(): void {
    this.router.navigate(['/submit-nade', this.selectedMap().id]);
  }
}
