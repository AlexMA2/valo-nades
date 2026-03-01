import { Component, input, output } from '@angular/core';
import { Agent } from '../../models';

@Component({
  selector: 'app-agent-card',
  imports: [],
  templateUrl: './agent-card.html',
})
export class AgentCard {
  agent = input.required<Agent>();

  isSelected = input<boolean>();
  isBlocked = input<boolean>();

  selectAgent = output<Agent>();

  onSelectAgent(agent: Agent) {
    this.selectAgent.emit(agent);
  }
}
