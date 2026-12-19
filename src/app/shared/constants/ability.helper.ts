import { abilities } from './abilities';
import { AgentEnum } from './agents';

/** Whether the ability in `slot` (1-4) of `agent` has lineups. */
export const isLineupable = (agent: AgentEnum, slot: number): boolean =>
  abilities[agent][slot - 1]?.lineupable ?? false;
