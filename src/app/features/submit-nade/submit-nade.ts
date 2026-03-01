import { TitleCasePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AGENTS } from '@constants/agents';
import { MAP_LIST } from '@constants/maps';
import { MapEnum } from '@models/map.model';
import { BodyMovement, CreateNade } from '@models/nade.model';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { SubmitNadeFacade } from './submit-nade.facade';

@Component({
  selector: 'app-submit-nade',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    NzButtonModule,
    NzIconModule,
    NzUploadModule,
    TitleCasePipe,
  ],
  templateUrl: './submit-nade.html',
  styleUrls: ['./submit-nade.scss'],
  host: {
    class: 'flex-1 flex flex-col min-h-0 w-full p-6 bg-[#0F0A1E] text-white overflow-auto',
  },
})
export class SubmitNade {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notification = inject(NzNotificationService);
  public facade = inject(SubmitNadeFacade);

  maps = MAP_LIST;
  agents = AGENTS;
  movements = Object.values(BodyMovement);
  abilities = [1, 2, 3, 4];

  // Map selection state
  mapParam = toSignal(this.route.paramMap);
  selectedMapId = signal<MapEnum>(MapEnum.ICEBOX);

  selectedMap = computed(() => {
    return this.maps.find((m) => m.id === this.selectedMapId()) || this.maps[0];
  });

  loading = signal(false);

  constructor() {
    const initialMap = this.route.snapshot.paramMap.get('mapId') as MapEnum;
    if (initialMap && Object.values(MapEnum).includes(initialMap)) {
      this.selectedMapId.set(initialMap);
    }
  }

  onMapClick(event: MouseEvent): void {
    this.facade.onMapClick(event);
  }

  beforeUploadPos = this.facade.beforeUploadPos;

  beforeUploadAim = this.facade.beforeUploadAim;

  submitForm(): void {
    if (!this.facade.validateForm.valid || !this.facade.position() || !this.facade.target()) {
      this.onInvalidData();
      return;
    }

    this.loading.set(true);

    this.facade.saveNade(this.selectedMapId()).subscribe({
      next: (result) => {
        this.loading.set(false);
        if (result.error) {
          this.notification.error('Error', result.error.message);
        } else {
          this.notification.success('Success', 'Nade submitted successfully!');
          //this.router.navigate(['/', this.selectedMapId()]);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.notification.error('Error', 'An unexpected error occurred during upload.');
        console.error(err);
      },
    });
  }

  private onInvalidData(): void {
    Object.values(this.facade.validateForm.controls).forEach((control) => {
      if (control.invalid) {
        control.markAsDirty();
        control.updateValueAndValidity({ onlySelf: true });
      }
    });
    if (!this.facade.position() || !this.facade.target()) {
      this.notification.warning(
        'Missing points',
        'Please select both position and target on the map.',
      );
    }
  }

  cancel(): void {
    this.router.navigate(['/', this.selectedMapId()]);
  }
}
