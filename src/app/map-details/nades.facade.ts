import { inject, Injectable, signal, computed } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { abilities, Ability } from '@constants/abilities';
import { AgentEnum } from '@constants/agents';
import { NADE_PROVIDER } from '@data-access/supabase/nade.provider';
import { MapEnum } from '@models/map.model';
import { Nade } from '@models/nade.model';
import { FavoriteNadesFacade } from './favorite-nades.facade';
import { groupByTarget, parseAbility, parseAgent, stepIndex } from './nades.helper';

/** Max % distance (on both axes) for two targets to be grouped together. */
const TARGET_GROUP_THRESHOLD = 1.8;

/** Scoped to MapDetails (see its `providers`) so filter state resets when leaving the page. */
@Injectable()
export class NadesFacade {
  private readonly nadeProvider = inject(NADE_PROVIDER);
  private readonly favorites = inject(FavoriteNadesFacade);

  // Filter State
  readonly selectedMap = signal<MapEnum | null>(null);
  readonly selectedAgent = signal<AgentEnum | null>(null);
  readonly selectedAbility = signal<number | null>(null);
  readonly onlyFavorites = signal(false);

  // Selection State
  private readonly selectedTargetGroup = signal<Nade[] | null>(null);
  private readonly selectedNadeId = signal<string | null>(null);

  readonly loading = signal(false);
  readonly favoriteIds = this.favorites.favoriteIds;

  /** Name and icon of the selected agent's selected ability. */
  readonly selectedAbilityInfo = computed<Ability | null>(() => {
    const agent = this.selectedAgent();
    const slot = this.selectedAbility();
    return agent && slot ? (abilities[agent][slot - 1] ?? null) : null;
  });

  // Derived: The actual nades list
  readonly allNades = toSignal(
    toObservable(
      computed(() => ({
        mapId: this.selectedMap(),
        agent: this.selectedAgent(),
        ability: this.selectedAbility(),
      })),
    ).pipe(
      tap(() => this.clearTarget()), // Reset selection when filters change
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

  /** The nades shown on the map, once the favorites filter is applied. */
  readonly visibleNades = computed(() => {
    const list = this.allNades();
    if (!this.onlyFavorites()) return list;
    const ids = this.favoriteIds();
    return list.filter((nade) => ids.has(nade.id));
  });

  // Cluster nades by target proximity
  readonly groupedTargets = computed(() =>
    groupByTarget(this.visibleNades(), TARGET_GROUP_THRESHOLD),
  );

  /** The selected landing spot's lineups that are still visible (e.g. after unfavoriting one). */
  readonly selectedGroup = computed(() => {
    const group = this.selectedTargetGroup();
    if (!group) return null;
    const visible = new Set(this.visibleNades().map((nade) => nade.id));
    const live = group.filter((nade) => visible.has(nade.id));
    return live.length ? live : null;
  });

  /** The lineup whose details are shown; the first one of the spot until the user picks another. */
  readonly selectedNade = computed(() => {
    const group = this.selectedGroup();
    if (!group) return null;
    return group.find((nade) => nade.id === this.selectedNadeId()) ?? group[0];
  });

  readonly selectedNadeIndex = computed(() => {
    const nade = this.selectedNade();
    return nade ? (this.selectedGroup()?.indexOf(nade) ?? -1) : -1;
  });

  /** Applies an agent and ability read from the URL, dropping values that are not valid. */
  restoreSelection(agentParam: string | null, abilityParam: string | null): void {
    const agent = parseAgent(agentParam);
    this.selectedAgent.set(agent);
    this.selectedAbility.set(parseAbility(agent, abilityParam));
  }

  setMap(mapId: MapEnum): void {
    this.selectedMap.set(mapId);
  }

  setAgent(agentId: AgentEnum): void {
    this.selectedAgent.set(agentId);
  }

  setAbility(ability: number | null): void {
    this.selectedAbility.set(ability);
  }

  setOnlyFavorites(onlyFavorites: boolean): void {
    this.onlyFavorites.set(onlyFavorites);
  }

  toggleTargetGroup(group: Nade[]): void {
    if (this.selectedTargetGroup() === group) {
      this.clearTarget();
    } else {
      this.selectedTargetGroup.set(group);
      this.selectedNadeId.set(null);
    }
  }

  clearTarget(): void {
    this.selectedTargetGroup.set(null);
    this.selectedNadeId.set(null);
  }

  selectNade(nade: Nade): void {
    this.selectedNadeId.set(nade.id);
  }

  /** Shows the previous (-1) or next (1) lineup of the selected landing spot. */
  stepNade(delta: number): void {
    const group = this.selectedGroup();
    if (!group || group.length < 2) return;
    this.selectNade(group[stepIndex(group.length, this.selectedNadeIndex(), delta)]);
  }

  toggleFavorite(nade: Nade): void {
    this.favorites.toggle(nade.id);
  }
}
