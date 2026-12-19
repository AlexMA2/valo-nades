import { inject, Injectable, signal, computed } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { AgentEnum } from '@constants/agents';
import { NADE_PROVIDER } from '@data-access/supabase/nade.provider';
import { MapEnum } from '@models/map.model';
import { Nade } from '@models/nade.model';

/** Max % distance (on both axes) for two targets to be grouped together. */
const TARGET_GROUP_THRESHOLD = 1.8;

/** Scoped to MapDetails (see its `providers`) so filter state resets when leaving the page. */
@Injectable()
export class NadesFacade {
  private readonly nadeProvider = inject(NADE_PROVIDER);

  // Filter State
  readonly selectedMap = signal<MapEnum | null>(null);
  readonly selectedAgent = signal<AgentEnum | null>(null);
  readonly selectedAbility = signal<number | null>(null);

  // Selection State
  readonly selectedTargetGroup = signal<Nade[] | null>(null);

  readonly loading = signal(false);

  // Derived: The actual nades list
  readonly allNades = toSignal(
    toObservable(
      computed(() => ({
        mapId: this.selectedMap(),
        agent: this.selectedAgent(),
        ability: this.selectedAbility(),
      })),
    ).pipe(
      tap(() => this.selectedTargetGroup.set(null)), // Reset selection when filters change
      // Errors are handled per request so a single failure doesn't kill the stream
      // (and leave `loading` stuck at true).
      switchMap(({ mapId, agent, ability }) => {
        // Incomplete filters clear the list, so nades of a previous ability don't linger.
        if (!mapId || !agent || !ability) {
          this.loading.set(false);
          return of([] as Nade[]);
        }

        this.loading.set(true);
        return this.nadeProvider.getNades(mapId, agent, ability).pipe(
          map((res) => {
            if (res.error) console.error(res.error);
            return res.data ?? [];
          }),
          catchError((err) => {
            console.error(err);
            return of([] as Nade[]);
          }),
          tap(() => this.loading.set(false)),
        );
      }),
    ),
    { initialValue: [] as Nade[] },
  );

  // Cluster nades by target proximity
  readonly groupedTargets = computed(() => {
    const list = this.allNades();
    const clusters: Nade[][] = [];

    list.forEach((nade) => {
      const cluster = clusters.find((c) => {
        const center = c[0].target;
        return (
          Math.abs(center.x - nade.target.x) <= TARGET_GROUP_THRESHOLD &&
          Math.abs(center.y - nade.target.y) <= TARGET_GROUP_THRESHOLD
        );
      });

      if (cluster) {
        cluster.push(nade);
      } else {
        clusters.push([nade]);
      }
    });

    return clusters;
  });

  readonly positionsForSelectedTarget = computed(() => this.selectedTargetGroup() || []);

  setMap(mapId: MapEnum): void {
    this.selectedMap.set(mapId);
  }

  setAgent(agentId: AgentEnum): void {
    this.selectedAgent.set(agentId);
  }

  setAbility(ability: number | null): void {
    this.selectedAbility.set(ability);
  }

  toggleTargetGroup(group: Nade[]): void {
    if (this.selectedTargetGroup() === group) {
      this.selectedTargetGroup.set(null);
    } else {
      this.selectedTargetGroup.set(group);
    }
  }

  // TODO: Toggle favorite for nade.id
  toggleFavorite(nade: Nade): void {}
}
