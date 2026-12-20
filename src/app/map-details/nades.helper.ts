import { isLineupable } from '@constants/ability.helper';
import { AgentEnum } from '@constants/agents';
import { Nade } from '@models/nade.model';

export type AbilitySlot = Nade['ability'];

const AGENT_IDS = Object.values(AgentEnum);
const ABILITY_SLOTS: readonly AbilitySlot[] = [1, 2, 3, 4];

/** Clusters nades whose targets are within `threshold` % (on both axes) of a cluster's first target. */
export const groupByTarget = (nades: readonly Nade[], threshold: number): Nade[][] => {
  const clusters: Nade[][] = [];

  nades.forEach((nade) => {
    const cluster = clusters.find(
      ([first]) =>
        Math.abs(first.target.x - nade.target.x) <= threshold &&
        Math.abs(first.target.y - nade.target.y) <= threshold,
    );

    if (cluster) {
      cluster.push(nade);
    } else {
      clusters.push([nade]);
    }
  });

  return clusters;
};

/** Reads an agent id from a URL value, ignoring case. Unknown values give `null`. */
export const parseAgent = (value: string | null): AgentEnum | null => {
  const wanted = value?.toLowerCase();
  return AGENT_IDS.find((id) => id.toLowerCase() === wanted) ?? null;
};

/** Reads an ability slot from a URL value; only slots of `agent` that have lineups are kept. */
export const parseAbility = (agent: AgentEnum | null, value: string | null): AbilitySlot | null => {
  const slot = ABILITY_SLOTS.find((s) => String(s) === value);
  return agent && slot && isLineupable(agent, slot) ? slot : null;
};

/** Moves `index` by `delta` inside a list of `length` items, wrapping around both ends. */
export const stepIndex = (length: number, index: number, delta: number): number =>
  length > 0 ? (((index + delta) % length) + length) % length : -1;

/** Whether a keyboard event comes from a field where the user is typing. */
export const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable === true);
