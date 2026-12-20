import { DOCUMENT, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzImageModule } from 'ng-zorro-antd/image';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { Crosshair } from '@components/crosshair/crosshair';
import { ValorantMap } from '@models/map.model';
import { NadesFacade } from '../nades.facade';
import { isTypingTarget } from '../nades.helper';

@Component({
  selector: 'app-map-nades',
  imports: [
    TitleCasePipe,
    NzTagModule,
    NzButtonModule,
    NzIconModule,
    NzImageModule,
    NzTooltipModule,
    Crosshair,
  ],
  templateUrl: './map-nades.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onKeydown($event)',
  },
})
export class MapNades {
  private readonly document = inject(DOCUMENT);

  readonly currentMap = input.required<ValorantMap>();
  protected readonly facade = inject(NadesFacade);

  /** Esc goes back to all landing spots, ←/→ switch between the lineups of the selected spot. */
  protected onKeydown(event: KeyboardEvent): void {
    if (
      !this.facade.selectedGroup() ||
      isTypingTarget(event.target) ||
      // The enlarged image preview uses these keys itself.
      this.document.querySelector('.ant-image-preview-wrap')
    ) {
      return;
    }

    switch (event.key) {
      case 'Escape':
        this.facade.clearTarget();
        break;
      case 'ArrowLeft':
        this.facade.stepNade(-1);
        break;
      case 'ArrowRight':
        this.facade.stepNade(1);
        break;
      default:
        return;
    }
    event.preventDefault();
  }
}
