import { Observable } from 'rxjs';
import { MapEnum } from '@models/map.model';
import { CreateNade, Nade } from '@models/nade.model';

/** Shape shared by Supabase responses and the local (Dexie/localStorage) provider. */
export interface ProviderResult<T> {
  data: T | null;
  error: { message: string } | null;
}

export interface NadeCount {
  map: MapEnum;
  count?: number;
  total?: number;
}

export interface UploadedImage {
  path: string;
}

export interface NadeProvider {
  createNade(nade: CreateNade): Observable<ProviderResult<unknown>>;
  uploadImage(file: File, path: string): Observable<ProviderResult<UploadedImage>>;
  getNades(map: string, agent: string, ability: number): Observable<ProviderResult<Nade[]>>;
  getNadesCount(): Observable<ProviderResult<NadeCount[]>>;
  getPublicUrl(path: string): string;
}
