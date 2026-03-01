import { AgentEnum } from '@constants/agents';
import { MapEnum } from '@models/index';

export interface MapFiltersDto {
  onlyFavorites: boolean;
  map: MapEnum | null;
  agent: AgentEnum | null;
  skill: 1 | 2 | 3 | 4 | null;
}
