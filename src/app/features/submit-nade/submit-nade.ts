import { TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTooltipDirective } from 'ng-zorro-antd/tooltip';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { Crosshair } from '@components/crosshair/crosshair';
import { abilities } from '@constants/abilities';
import { isLineupable } from '@constants/ability.helper';
import { AgentEnum, AGENTS } from '@constants/agents';
import { MAP_LIST } from '@constants/maps';
import { MapEnum } from '@models/map.model';
import { BodyMovement } from '@models/nade.model';
import { SubmitNadeFacade } from './submit-nade.facade';

@Component({
  selector: 'app-submit-nade',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NzFormModule,
    NzSelectModule,
    NzButtonModule,
    NzIconModule,
    NzUploadModule,
    TitleCasePipe,
    Crosshair,
    NzTooltipDirective,
  ],
  templateUrl: './submit-nade.html',
  styleUrl: './submit-nade.scss',
  providers: [SubmitNadeFacade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex-1 flex flex-col min-h-0 w-full p-6 bg-[#0F0A1E] text-white overflow-auto',
  },
})
export class SubmitNade {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notification = inject(NzNotificationService);
  protected readonly facade = inject(SubmitNadeFacade);

  protected readonly maps = MAP_LIST;
  protected readonly agents = AGENTS;
  protected readonly movements = Object.values(BodyMovement);

  private readonly selectedAgent = toSignal<AgentEnum | null>(
    this.facade.validateForm.controls['agent'].valueChanges,
    { initialValue: null },
  );

  /** The four ability slots, with the selected agent's ability once there is one. */
  protected readonly abilitySlots = computed(() => {
    const agentId = this.selectedAgent();
    return ([1, 2, 3, 4] as const).map((slot) => {
      const ability = agentId ? abilities[agentId][slot - 1] : null;
      const disabled = !!agentId && !isLineupable(agentId, slot);
      return { slot, ability, disabled, label: ability?.name ?? `Skill ${slot}` };
    });
  });

  // Map selection state
  protected readonly selectedMapId = signal<MapEnum>(MapEnum.ICEBOX);

  protected readonly selectedMap = computed(
    () => this.maps.find((m) => m.id === this.selectedMapId()) || this.maps[0],
  );

  protected readonly loading = signal(false);

  constructor() {
    const initialMap = this.route.snapshot.paramMap.get('mapId') as MapEnum;
    if (initialMap && Object.values(MapEnum).includes(initialMap)) {
      this.selectedMapId.set(initialMap);
    }
  }

  protected onMapClick(event: MouseEvent): void {
    this.facade.onMapClick(event);
  }

  protected submitForm(): void {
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

  protected cancel(): void {
    this.router.navigate(['/', this.selectedMapId()]);
  }
}
