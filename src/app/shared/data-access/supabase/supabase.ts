import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../../environments/environment';
import { CreateNade } from '../../models/nade.model';
import { from, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Supabase {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  createNade(nade: CreateNade): Observable<any> {
    return from(this.supabase.from('nades').insert([nade]));
  }

  uploadImage(file: File, path: string): Observable<any> {
    return from(this.supabase.storage.from('nades-images').upload(path, file));
  }

  getNades(map: string, agent: string, ability: number): Observable<any> {
    return from(
      this.supabase
        .from('nades')
        .select('*')
        .ilike('map', map)
        .ilike('agent', agent)
        .eq('ability', ability),
    );
  }

  getNadesCount(): Observable<any> {
    return from(this.supabase.from('count_by_map').select('*'));
  }

  getPublicUrl(path: string): string {
    return this.supabase.storage.from('nades-images').getPublicUrl(path).data.publicUrl;
  }
}
