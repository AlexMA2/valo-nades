import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { form, FormField } from '@angular/forms/signals';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { abilities } from '@constants/abilities';
import { isLineupable } from '@constants/ability.helper';
import { MAP_LIST } from '@constants/maps';
import { MapEnum, ValorantMap } from '@models/index';
import { NadesFacade } from '../nades.facade';
import { AgentOrderFacade } from './agent-order.facade';
import { MapFiltersDto } from './map-filters.model';

@Component({
  selector: 'app-map-filters',
  imports: [
    NzRadioModule,
    NzButtonModule,
    NzSelectModule,
    NzIconModule,
    NzSwitchModule,
    FormField,
    CdkDropList,
    CdkDrag,
  ],
  templateUrl: './map-filters.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapFilters {
  private readonly nadesFacade = inject(NadesFacade);
  private readonly agentOrder = inject(AgentOrderFacade);

  readonly currentMap = input.required<ValorantMap>();
  readonly mapSelected = output<MapEnum>();
  readonly submitNade = output<void>();

  /**
   * Options
   */
  protected readonly maps = MAP_LIST;
  protected readonly agents = this.agentOrder.agents;
  private readonly filtersModel = signal<MapFiltersDto>({
    onlyFavorites: false,
    map: null,
    // Restored from the facade: the mobile drawer recreates this component on every open.
    agent: this.nadesFacade.selectedAgent(),
    skill: this.nadesFacade.selectedAbility() as MapFiltersDto['skill'],
  });

  protected readonly filtersForm = form(this.filtersModel);

  /** The four skill slots, with the selected agent's ability once there is one. */
  protected readonly skills = computed(() => {
    const agentId = this.filtersForm.agent().value();
    return ([1, 2, 3, 4] as const).map((slot) => ({
      slot,
      ability: agentId ? abilities[agentId][slot - 1] : null,
      disabled: !!agentId && !isLineupable(agentId, slot),
    }));
  });

  constructor() {
    effect(() => {
      this.filtersForm.map().value.set(this.currentMap().id);
    });

    effect(() => {
      const mapId = this.filtersForm.map().value();
      const agentId = this.filtersForm.agent().value();
      const skillId = this.filtersForm.skill().value();

      if (mapId) {
        this.nadesFacade.setMap(mapId);
        this.mapSelected.emit(mapId);
      }
      if (agentId) {
        this.nadesFacade.setAgent(agentId);
      }
      if (agentId && skillId) {
        // The new agent may not have lineups for the slot that was selected.
        if (isLineupable(agentId, skillId)) {
          this.nadesFacade.setAbility(skillId);
        } else {
          untracked(() => this.filtersForm.skill().value.set(null));
          this.nadesFacade.setAbility(null);
        }
      }
    });
  }

  protected onAgentDrop(event: CdkDragDrop<unknown>): void {
    this.agentOrder.move(event.previousIndex, event.currentIndex);
  }

  protected onSubmitNade(): void {
    this.submitNade.emit();
  }
}
