import { MAP_LIST } from '@constants/maps';
import { Component, inject, signal } from '@angular/core';
import { MapCard } from './map-card/map-card';
import { Supabase } from '../shared/data-access/supabase/supabase';
import { MapEnum } from '../shared/models';

@Component({
  selector: 'app-home',
  imports: [MapCard],
  templateUrl: './home.html',
})
export class Home {
  MAP_LIST = MAP_LIST;

  private supabaseService = inject(Supabase);

  nadesCount = signal<Partial<Record<MapEnum, number>>>({});

  constructor() {
    this.supabaseService.getNadesCount().subscribe({
      next: (res) => {
        console.log('🚀 ~ Home ~ constructor ~ res:', res);
        for (const map of res.data) {
          this.nadesCount.update((prev) => ({
            ...prev,
            [map.map]: map.total,
          }));
        }
      },
      error: (err) => {
        console.error(err);
      },
    });
  }
}
