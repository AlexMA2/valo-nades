import { MapEnum } from '@models/map.model';
import { BodyMovement, CreateNade } from '@models/nade.model';
import { inject, Injectable, signal } from '@angular/core';

import { Supabase } from '@data-access/supabase/supabase';
import { forkJoin, map, Observable, switchMap } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzUploadFile } from 'ng-zorro-antd/upload';

@Injectable({
  providedIn: 'root',
})
export class SubmitNadeFacade {
  private supabase = inject(Supabase);

  private fb = inject(FormBuilder);

  // Points selection state
  selectingType = signal<'position' | 'target' | null>(null);
  position = signal<{ x: number; y: number } | null>(null);
  target = signal<{ x: number; y: number } | null>(null);

  positionFileList = signal<NzUploadFile[]>([]);
  aimFileList = signal<NzUploadFile[]>([]);

  positionPreview = signal<string | null>(null);
  aimPreview = signal<string | null>(null);

  validateForm: FormGroup = this.fb.group({
    agent: [null, [Validators.required]],
    ability: [null, [Validators.required]],
    movements: [[BodyMovement.STAND], [Validators.required]],
    // URL or reference for images
    positionImg: ['', [Validators.required]],
    aimImg: ['', [Validators.required]],
  });

  beforeUploadPos = (file: NzUploadFile): boolean => {
    this.positionFileList.set([file]);
    this.validateForm.get('positionImg')?.setValue(file.name);

    const reader = new FileReader();
    reader.onload = () => this.positionPreview.set(reader.result as string);
    reader.readAsDataURL(file as any);

    return false;
  };

  beforeUploadAim = (file: NzUploadFile): boolean => {
    this.aimFileList.set([file]);
    this.validateForm.get('aimImg')?.setValue(file.name);

    const reader = new FileReader();
    reader.onload = () => this.aimPreview.set(reader.result as string);
    reader.readAsDataURL(file as any);

    return false;
  };

  saveNade(mapId: MapEnum): Observable<any> {
    // forkJoin will wait for both uploads to complete
    const posFile = this.positionFileList()[0] as any as File;
    const aimFile = this.aimFileList()[0] as any as File;

    return forkJoin({
      posUrl: this.uploadImage(mapId, posFile, 'pos'),
      aimUrl: this.uploadImage(mapId, aimFile, 'aim'),
    }).pipe(
      switchMap((urls: any) => {
        const posUrl = urls.posUrl as string;
        const aimUrl = urls.aimUrl as string;
        const formValue = this.validateForm.value;
        const nadeData: CreateNade = {
          map: mapId,
          agent: formValue.agent,
          ability: formValue.ability as 1 | 2 | 3 | 4,
          position: this.position()!,
          target: this.target()!,
          metadata: {
            positionImg: posUrl,
            aimImg: aimUrl,
            movements: formValue.movements,
          },
        };
        return this.supabase.createNade(nadeData);
      }),
    );
  }

  onMapClick(event: MouseEvent): void {
    if (!this.selectingType()) return;

    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    const boundedX = Math.max(0, Math.min(100, x));
    const boundedY = Math.max(0, Math.min(100, y));

    if (this.selectingType() === 'position') {
      this.position.set({ x: boundedX, y: boundedY });
    } else {
      this.target.set({ x: boundedX, y: boundedY });
    }
    this.selectingType.set(null);
  }

  private uploadImage(mapId: string, file: File, prefix: string): any {
    const timestamp = new Date().getTime();
    const fileName = `${prefix}_${mapId}_${timestamp}`;
    const filePath = `${mapId.toLowerCase()}/${fileName}`;

    return this.supabase.uploadImage(file, filePath).pipe(
      map((res) => {
        if (res.error) throw res.error;
        return this.supabase.getPublicUrl(filePath);
      }),
    );
  }
}
