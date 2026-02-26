import { MapEnum } from './map.model';
import { Person } from './person.model';
import { Position } from './position.model';

export interface Nade {
  id: string;
  map: MapEnum;
  position: Position;
  target: Position;
  metadata: NadeMetadata;
  ability: string;
  agent: string;
  created_at: string;
  updated_at?: string;
  createdBy?: Person;
}

export interface NadeMetadata {
  targetImg: string;
  aimImg: string;
  extra: any; // Depends on the agent
  movements: BodyMovement[];
}

export enum BodyMovement {
  STAND = 'stand',
  WALK = 'walk',
  RUN = 'run',
  JUMP = 'jump',
  CROUCH = 'crouch',
}
