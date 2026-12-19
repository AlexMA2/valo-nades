import { inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzUploadFile } from 'ng-zorro-antd/upload';
import { forkJoin, map, Observable, switchMap } from 'rxjs';
import { isLineupable } from '@constants/ability.helper';
import { AgentEnum } from '@constants/agents';
import { NADE_PROVIDER } from '@data-access/supabase/nade.provider';
import { ProviderResult } from '@data-access/supabase/nade-provider.interface';
import { MapEnum } from '@models/map.model';
import { BodyMovement, CreateNade } from '@models/nade.model';
import { Position } from '@models/position.model';

type SelectingType = 'position' | 'target';
type ImagePrefix = 'pos' | 'aim';

/** Scoped to SubmitNade (see its `providers`) so the form starts clean on every visit. */
@Injectable()
export class SubmitNadeFacade {
  private readonly nadeProvider = inject(NADE_PROVIDER);
  private readonly fb = inject(FormBuilder);

  // Points selection state
  readonly selectingType = signal<SelectingType | null>(null);
  readonly position = signal<Position | null>(null);
  readonly target = signal<Position | null>(null);

  readonly positionFileList = signal<NzUploadFile[]>([]);
  readonly aimFileList = signal<NzUploadFile[]>([]);

  readonly positionPreview = signal<string | null>(null);
  readonly aimPreview = signal<string | null>(null);

  readonly validateForm: FormGroup = this.fb.group({
    agent: [null, [Validators.required]],
    ability: [null, [Validators.required]],
    movements: [[BodyMovement.STAND], [Validators.required]],
    // URL or reference for images
    positionImg: ['', [Validators.required]],
    aimImg: ['', [Validators.required]],
  });

  constructor() {
    this.validateForm.controls['agent'].valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((agent: AgentEnum | null) => {
        const ability = this.validateForm.controls['ability'];
        if (agent && ability.value && !isLineupable(agent, ability.value)) {
          ability.reset();
        }
      });
  }

  readonly beforeUploadPos = (file: NzUploadFile): boolean => {
    this.positionFileList.set([file]);
    this.validateForm.get('positionImg')?.setValue(file.name);
    this.readPreview(file, (url) => this.positionPreview.set(url));
    return false;
  };

  readonly beforeUploadAim = (file: NzUploadFile): boolean => {
    this.aimFileList.set([file]);
    this.validateForm.get('aimImg')?.setValue(file.name);
    this.readPreview(file, (url) => this.aimPreview.set(url));
    return false;
  };

  saveNade(mapId: MapEnum): Observable<ProviderResult<unknown>> {
    // nz-upload hands the raw File object to nzBeforeUpload
    const posFile = this.positionFileList()[0] as unknown as File;
    const aimFile = this.aimFileList()[0] as unknown as File;

    // forkJoin will wait for both uploads to complete
    return forkJoin({
      posUrl: this.uploadImage(mapId, posFile, 'pos'),
      aimUrl: this.uploadImage(mapId, aimFile, 'aim'),
    }).pipe(
      switchMap(({ posUrl, aimUrl }) => {
        const formValue = this.validateForm.value;
        const nadeData: CreateNade = {
          map: mapId,
          agent: formValue.agent,
          ability: formValue.ability as CreateNade['ability'],
          position: this.position()!,
          target: this.target()!,
          metadata: {
            positionImg: posUrl,
            aimImg: aimUrl,
            movements: formValue.movements,
          },
        };
        return this.nadeProvider.createNade(nadeData);
      }),
    );
  }

  onMapClick(event: MouseEvent): void {
    if (!this.selectingType()) return;

    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    const point: Position = {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    };

    if (this.selectingType() === 'position') {
      this.position.set(point);
    } else {
      this.target.set(point);
    }
    this.selectingType.set(null);
  }

  private readPreview(file: NzUploadFile, onLoad: (dataUrl: string) => void): void {
    const reader = new FileReader();
    reader.onload = () => onLoad(reader.result as string);
    reader.readAsDataURL(file as unknown as Blob);
  }

  private uploadImage(mapId: string, file: File, prefix: ImagePrefix): Observable<string> {
    const timestamp = new Date().getTime();
    const fileName = `${prefix}_${mapId}_${timestamp}`;
    const filePath = `${mapId.toLowerCase()}/${fileName}`;

    return this.nadeProvider.uploadImage(file, filePath).pipe(
      map((res) => {
        if (res.error) throw res.error;
        return this.nadeProvider.getPublicUrl(filePath);
      }),
    );
  }
}
