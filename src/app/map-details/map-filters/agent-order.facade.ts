import { moveItemInArray } from '@angular/cdk/drag-drop';
import { Injectable, signal } from '@angular/core';
import { AGENTS } from '@constants/agents';
import { Agent } from '@models/agent.model';
import { sortAgents } from './agent-order.helper';

export const AGENT_ORDER_KEY = 'valonades.agent-order';

/** The user's own agent ordering, persisted only in this browser. */
@Injectable({ providedIn: 'root' })
export class AgentOrderFacade {
  private readonly orderedAgents = signal<Agent[]>(sortAgents(AGENTS, this.read()));

  readonly agents = this.orderedAgents.asReadonly();

  move(previousIndex: number, currentIndex: number): void {
    if (previousIndex === currentIndex) return;

    const next = [...this.orderedAgents()];
    moveItemInArray(next, previousIndex, currentIndex);
    this.orderedAgents.set(next);
    this.save(next);
  }

  private read(): string[] {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(AGENT_ORDER_KEY) ?? '[]');
      return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }

  private save(agents: Agent[]): void {
    try {
      localStorage.setItem(AGENT_ORDER_KEY, JSON.stringify(agents.map((agent) => agent.id)));
    } catch (error) {
      // Storage can be full or blocked; the order still applies for this session.
      console.error(error);
    }
  }
}
