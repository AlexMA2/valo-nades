import { TestBed } from '@angular/core/testing';
import { AGENTS, AgentEnum } from '@constants/agents';
import { AGENT_ORDER_KEY, AgentOrderFacade } from './agent-order.facade';
import { sortAgents } from './agent-order.helper';

describe('agent order', () => {
  beforeEach(() => localStorage.clear());

  it('should put saved agents first and keep the rest in default order', () => {
    const sorted = sortAgents(AGENTS, [AgentEnum.SOVA, 'unknown', AgentEnum.JETT]);

    expect(sorted.slice(0, 3).map((a) => a.id)).toEqual([AgentEnum.SOVA, AgentEnum.JETT, AGENTS[0].id]);
    expect(sorted.length).toBe(AGENTS.length);
  });

  it('should persist a moved agent', () => {
    const facade = TestBed.inject(AgentOrderFacade);

    facade.move(0, 1);

    expect(facade.agents()[1].id).toBe(AGENTS[0].id);
    expect(JSON.parse(localStorage.getItem(AGENT_ORDER_KEY)!)[1]).toBe(AGENTS[0].id);
  });

  it('should fall back to the default order when the stored value is corrupt', () => {
    localStorage.setItem(AGENT_ORDER_KEY, '{oops');

    expect(TestBed.inject(AgentOrderFacade).agents()).toEqual(AGENTS);
  });
});
