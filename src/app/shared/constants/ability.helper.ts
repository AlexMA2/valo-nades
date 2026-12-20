import { abilities } from './abilities';
import { AgentEnum } from './agents';

/** Default Valorant keybind of each ability slot (1-4). */
export const ABILITY_KEYS = ['C', 'Q', 'E', 'X'] as const;

/** Whether the ability in `slot` (1-4) of `agent` has lineups. */
export const isLineupable = (agent: AgentEnum, slot: number): boolean =>
  abilities[agent][slot - 1]?.lineupable ?? false;
