import { Injectable } from '@angular/core';
import { Observable, of, from } from 'rxjs';
import Dexie, { type Table } from 'dexie';
import { CreateNade, Nade, NadeStatus } from '@models/nade.model';
import {
  NadeCount,
  NadeProvider,
  ProviderResult,
  UploadedImage,
} from './nade-provider.interface';

/**
 * Dexie Database Schema for local storage
 */
export interface LocalImage {
  path: string;
  blob: Blob;
}

export class ValoNadesDb extends Dexie {
  images!: Table<LocalImage>;

  constructor() {
    super('ValoNadesLocalDB');
    this.version(1).stores({
      images: 'path', // Primary key
    });
  }
}

@Injectable({
  providedIn: 'root',
})
export class LocalNadeProvider implements NadeProvider {
  private readonly NADES_KEY = 'local_nades';
  private readonly db = new ValoNadesDb();
  private readonly imageUrlCache = new Map<string, string>();

  constructor() {
    this.initializeNadesStorage();
    void this.preloadImages();
  }

  private initializeNadesStorage(): void {
    if (!localStorage.getItem(this.NADES_KEY)) {
      localStorage.setItem(this.NADES_KEY, JSON.stringify([]));
    }
  }

  /**
   * Preload images to memory as Object URLs for synchronous recovery
   */
  private async preloadImages(): Promise<void> {
    try {
      const items = await this.db.images.toArray();
      items.forEach((item) => {
        const url = URL.createObjectURL(item.blob);
        this.imageUrlCache.set(item.path, url);
      });
    } catch (error) {
      console.error('Error preloading images from Dexie:', error);
    }
  }

  createNade(nade: CreateNade): Observable<ProviderResult<Nade[]>> {
    const nades = this.getLocalNades();
    const newNade: Nade = {
      ...nade,
      id: Math.random().toString(36).substring(2, 9),
      created_at: new Date().toISOString(),
      status: (nade as Partial<Nade>).status || NadeStatus.PENDING,
    };
    nades.push(newNade);
    this.saveLocalNades(nades);
    return of({ data: [newNade], error: null });
  }

  /**
   * Saves an image using Dexie's clean API
   */
  uploadImage(file: File, path: string): Observable<ProviderResult<UploadedImage>> {
    return from(this.saveImageToDb(file, path));
  }

  private async saveImageToDb(file: File, path: string): Promise<ProviderResult<UploadedImage>> {
    try {
      await this.db.images.put({ path, blob: file });

      // Update cache
      const url = URL.createObjectURL(file);
      this.imageUrlCache.set(path, url);

      return { data: { path }, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  }

  getPublicUrl(path: string): string {
    return (
      this.imageUrlCache.get(path) || `https://via.placeholder.com/600x400?text=Resolving+Image...`
    );
  }

  getNades(map: string, agent: string, ability: number): Observable<ProviderResult<Nade[]>> {
    const nades = this.getLocalNades();
    const filteredNades = nades.filter(
      (n) =>
        n.map.toLowerCase() === map.toLowerCase() &&
        n.agent.toLowerCase() === agent.toLowerCase() &&
        Number(n.ability) === Number(ability),
    );
    return of({ data: filteredNades, error: null });
  }

  getNadesCount(): Observable<ProviderResult<NadeCount[]>> {
    const nades = this.getLocalNades();
    const countByMap: Partial<Record<Nade['map'], number>> = {};
    nades.forEach((n) => {
      countByMap[n.map] = (countByMap[n.map] || 0) + 1;
    });

    const data = (Object.entries(countByMap) as [Nade['map'], number][]).map(([map, count]) => ({
      map,
      count,
      total: count,
    }));
    return of({ data, error: null });
  }

  private getLocalNades(): Nade[] {
    const data = localStorage.getItem(this.NADES_KEY);
    return data ? (JSON.parse(data) as Nade[]) : [];
  }

  private saveLocalNades(nades: Nade[]): void {
    localStorage.setItem(this.NADES_KEY, JSON.stringify(nades));
  }
}
