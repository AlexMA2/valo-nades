import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-crosshair',
  templateUrl: './crosshair.html',
  styleUrl: './crosshair.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Crosshair {
  readonly gap = input<number>(3);
  readonly length = input<number>(8);
  readonly color = input<string>('');

  protected readonly size = computed(() => this.length() * 2 + this.gap() * 2);

  protected readonly cssVariables = computed(() => ({
    '--ch-gap': `${this.gap()}px`,
    '--ch-length': `${this.length()}px`,
    '--ch-color': this.color(),
  }));
}
