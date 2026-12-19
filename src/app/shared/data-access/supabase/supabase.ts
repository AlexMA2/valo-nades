import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '@environments/environment';
import { CreateNade, Nade } from '@models/nade.model';
import { from, Observable } from 'rxjs';
import {
  NadeCount,
  NadeProvider,
  ProviderResult,
  UploadedImage,
} from './nade-provider.interface';

const NADES_TABLE = 'nades';
const NADES_COUNT_VIEW = 'count_by_map';
const NADES_BUCKET = 'nades-images';

@Injectable({
  providedIn: 'root',
})
export class SupabaseNadeProvider implements NadeProvider {
  private readonly supabase: SupabaseClient = createClient(
    environment.supabaseUrl,
    environment.supabaseKey,
  );

  createNade(nade: CreateNade): Observable<ProviderResult<unknown>> {
    return from(this.supabase.from(NADES_TABLE).insert([nade]));
  }

  uploadImage(file: File, path: string): Observable<ProviderResult<UploadedImage>> {
    return from(this.supabase.storage.from(NADES_BUCKET).upload(path, file));
  }

  getNades(map: string, agent: string, ability: number): Observable<ProviderResult<Nade[]>> {
    return from(
      this.supabase
        .from(NADES_TABLE)
        .select('*')
        .ilike('map', map)
        .ilike('agent', agent)
        .eq('ability', ability),
    );
  }

  getNadesCount(): Observable<ProviderResult<NadeCount[]>> {
    return from(this.supabase.from(NADES_COUNT_VIEW).select('*'));
  }

  getPublicUrl(path: string): string {
    return this.supabase.storage.from(NADES_BUCKET).getPublicUrl(path).data.publicUrl;
  }
}
