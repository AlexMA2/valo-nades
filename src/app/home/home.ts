import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MAP_LIST } from '@constants/maps';
import { NADE_PROVIDER } from '@data-access/supabase/nade.provider';
import { MapEnum } from '@models/map.model';
import { MapCard } from './map-card/map-card';

@Component({
  selector: 'app-home',
  imports: [MapCard],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly nadeProvider = inject(NADE_PROVIDER);

  protected readonly MAP_LIST = MAP_LIST;
  protected readonly nadesCount = signal<Partial<Record<MapEnum, number>>>({});

  constructor() {
    this.nadeProvider
      .getNadesCount()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (res) => {
          if (!res.data) return;
          for (const map of res.data) {
            this.nadesCount.update((prev) => ({
              ...prev,
              [map.map]: map.total || map.count,
            }));
          }
        },
        error: (err) => {
          console.error(err);
        },
      });
  }
}
