import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Agent } from '@models/agent.model';

@Component({
  selector: 'app-agent-card',
  templateUrl: './agent-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgentCard {
  readonly agent = input.required<Agent>();

  readonly isSelected = input<boolean>();
  readonly isBlocked = input<boolean>();

  readonly selectAgent = output<Agent>();

  protected onSelectAgent(agent: Agent): void {
    this.selectAgent.emit(agent);
  }
}
