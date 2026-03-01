import { Component, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValorantMap } from '@models/map.model';
import { NadesFacade } from '../nades.facade';

import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTypographyModule } from 'ng-zorro-antd/typography';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { NzImageModule } from 'ng-zorro-antd/image';

@Component({
  selector: 'app-map-nades',
  standalone: true,
  imports: [
    CommonModule,
    NzPopoverModule,
    NzIconModule,
    NzTypographyModule,
    NzTagModule,
    NzButtonModule,
    NzImageModule,
    NzTooltipModule,
  ],
  templateUrl: './map-nades.html',
})
export class MapNades {
  currentMap = input.required<ValorantMap>();
  public facade = inject(NadesFacade);
}
