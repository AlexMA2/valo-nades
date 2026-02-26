import { ValorantMap } from '@/app/shared/models';
import { CommonModule } from '@angular/common';
import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AGENTS } from '@constants/agents';
import { MAP_LIST } from '@constants/maps';

@Component({
  selector: 'app-map-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './map-filters.html',
})
export class MapFilters {
  currentMap = input.required<ValorantMap>();
  mapSelected = output<string>();

  isFavorite = signal(false);
  selectedTeam = signal('any');

  teams = ['any', 'defendant', 'attackers'];
  maps = MAP_LIST;
  agents = AGENTS;
  skills = [1, 2, 3];

  toggleFavorite() {
    this.isFavorite.set(!this.isFavorite());
  }

  onMapChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.mapSelected.emit(value);
  }
}
