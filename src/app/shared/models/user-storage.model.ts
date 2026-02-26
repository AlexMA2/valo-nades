import { MapEnum } from './map.model';
import { Nade } from './nade.model';

export interface UserStorage {
  last_session?: string;
  favorite_agent?: string;
  favorite_map?: string;
  favorite_ability?: string;
  favorite_nades?: Record<MapEnum, string[]>; //nade id
  customNades?: Record<MapEnum, Nade[]>; //nade object
}
