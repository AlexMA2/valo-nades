import { TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzImageModule } from 'ng-zorro-antd/image';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { Crosshair } from '@components/crosshair/crosshair';
import { ValorantMap } from '@models/map.model';
import { NadesFacade } from '../nades.facade';

@Component({
  selector: 'app-map-nades',
  imports: [
    TitleCasePipe,
    NzPopoverModule,
    NzTagModule,
    NzButtonModule,
    NzImageModule,
    NzTooltipModule,
    Crosshair,
  ],
  templateUrl: './map-nades.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapNades {
  readonly currentMap = input.required<ValorantMap>();
  protected readonly facade = inject(NadesFacade);
}
