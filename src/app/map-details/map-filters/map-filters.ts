import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { AGENTS } from '@constants/agents';
import { MAP_LIST } from '@constants/maps';
import { MapEnum, ValorantMap } from '@models/index';
import { NadesFacade } from '../nades.facade';
import { MapFiltersDto } from './map-filters.model';

@Component({
  selector: 'app-map-filters',
  imports: [NzRadioModule, NzButtonModule, NzSelectModule, NzIconModule, NzSwitchModule, FormField],
  templateUrl: './map-filters.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapFilters {
  private readonly nadesFacade = inject(NadesFacade);

  readonly currentMap = input.required<ValorantMap>();
  readonly mapSelected = output<MapEnum>();
  readonly submitNade = output<void>();

  /**
   * Options
   */
  protected readonly maps = MAP_LIST;
  protected readonly agents = AGENTS;
  protected readonly skills = [1, 2, 3, 4] as const;

  private readonly filtersModel = signal<MapFiltersDto>({
    onlyFavorites: false,
    map: null,
    agent: null,
    skill: null,
  });

  protected readonly filtersForm = form(this.filtersModel);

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
      if (skillId !== null && skillId !== undefined) {
        this.nadesFacade.setAbility(skillId);
      }
    });
  }

  protected onSubmitNade(): void {
    this.submitNade.emit();
  }
}
