import { Agent } from '@models/agent.model';

/**
 * Sorts `agents` following `savedIds`. Unknown ids are ignored and agents missing
 * from the saved order (e.g. newly released ones) keep their default order at the end.
 */
export const sortAgents = (agents: readonly Agent[], savedIds: readonly string[]): Agent[] => {
  const rank = new Map(savedIds.map((id, index) => [id, index]));
  const rankOf = (agent: Agent): number => rank.get(agent.id) ?? savedIds.length;

  return [...agents].sort((a, b) => rankOf(a) - rankOf(b));
};
