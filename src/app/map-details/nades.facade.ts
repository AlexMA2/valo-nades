import { inject, Injectable, signal, computed } from '@angular/core';
import { Supabase } from '@data-access/supabase/supabase';
import { Nade } from '@models/nade.model';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap, filter, map, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NadesFacade {
  private supabase = inject(Supabase);

  // Filter State
  selectedMap = signal<string | null>(null);
  selectedAgent = signal<string | null>(null);
  selectedAbility = signal<number | null>(null);

  // Selection State
  selectedTargetGroup = signal<Nade[] | null>(null);

  loading = signal(false);

  // Derived: The actual nades list
  allNades = toSignal(
    toObservable(
      computed(() => ({
        mapId: this.selectedMap(),
        agent: this.selectedAgent(),
        ability: this.selectedAbility(),
      })),
    ).pipe(
      filter((filters) => !!filters.mapId && !!filters.agent && !!filters.ability),
      tap(() => {
        this.loading.set(true);
        this.selectedTargetGroup.set(null); // Reset selection when filters change
      }),
      switchMap((filters) =>
        this.supabase.getNades(filters.mapId!, filters.agent!, filters.ability!),
      ),
      tap(() => this.loading.set(false)),
      map((res) => (res.data as Nade[]) || []),
    ),
    { initialValue: [] as Nade[] },
  );

  // Cluster nades by target proximity (~2% threshold)
  groupedTargets = computed(() => {
    const list = this.allNades();
    const clusters: Nade[][] = [];
    const threshold = 1.8; // % distance for grouping

    list.forEach((nade) => {
      const cluster = clusters.find((c) => {
        const center = c[0].target;
        return (
          Math.abs(center.x - nade.target.x) <= threshold &&
          Math.abs(center.y - nade.target.y) <= threshold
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

  positionsForSelectedTarget = computed(() => this.selectedTargetGroup() || []);

  setMap(mapId: string) {
    this.selectedMap.set(mapId);
  }

  setAgent(agentId: string) {
    this.selectedAgent.set(agentId);
  }

  setAbility(ability: number) {
    this.selectedAbility.set(ability);
  }

  toggleTargetGroup(group: Nade[]) {
    if (this.selectedTargetGroup() === group) {
      this.selectedTargetGroup.set(null);
    } else {
      this.selectedTargetGroup.set(group);
    }
  }

  toggleFavorite(nade: Nade) {
    console.log('TODO: Toggle favorite for nade', nade.id);
  }
}
