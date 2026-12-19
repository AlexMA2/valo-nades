import { AgentEnum } from '../constants';
import { MapEnum } from './map.model';
import { Person } from './person.model';
import { Position } from './position.model';

export enum NadeStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface Nade {
  id: string;
  map: MapEnum;
  position: Position;
  target: Position;
  metadata: NadeMetadata;
  ability: 1 | 2 | 3 | 4;
  agent: AgentEnum;
  status: NadeStatus;
  created_at: string;
  updated_at?: string;
  createdBy?: Person;
}

export interface CreateNade {
  map: MapEnum;
  position: Position;
  target: Position;
  metadata: NadeMetadata;
  ability: 1 | 2 | 3 | 4;
  agent: AgentEnum;
  // decimal seconds
  duration?: number;
}

export interface NadeMetadata {
  positionImg: string;
  aimImg: string;
  extra?: Record<string, unknown>; // Depends on the agent
  movements: BodyMovement[];
}

export enum BodyMovement {
  STAND = 'stand',
  WALK = 'walk',
  RUN = 'run',
  JUMP = 'jump',
  CROUCH = 'crouch',
}
