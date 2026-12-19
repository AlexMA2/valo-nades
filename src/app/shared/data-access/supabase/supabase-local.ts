import { Injectable } from '@angular/core';
import { Observable, of, from, map } from 'rxjs';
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

/** Stable reference stored in the nade instead of a `blob:` URL (those die on reload). */
const LOCAL_IMAGE_PREFIX = 'local-image:';

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="100%" height="100%" fill="#16212b"/><text x="50%" y="50%" fill="#8b978f" font-family="sans-serif" font-size="24" text-anchor="middle" dominant-baseline="middle">Image not available</text></svg>',
  );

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
  /** Resolves once the stored images are loaded into `imageUrlCache`. */
  private readonly imagesReady: Promise<void>;

  constructor() {
    this.initializeNadesStorage();
    this.imagesReady = this.preloadImages();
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
      items.forEach((item) => this.cacheImage(item.path, item.blob));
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

      this.cacheImage(path, file);

      return { data: { path }, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  }

  /** Returns a persistent reference; it is resolved to an object URL when nades are read. */
  getPublicUrl(path: string): string {
    return `${LOCAL_IMAGE_PREFIX}${path}`;
  }

  getNades(mapId: string, agent: string, ability: number): Observable<ProviderResult<Nade[]>> {
    return from(this.imagesReady).pipe(
      map(() => {
        const filteredNades = this.getLocalNades()
          .filter(
            (n) =>
              n.map.toLowerCase() === mapId.toLowerCase() &&
              n.agent.toLowerCase() === agent.toLowerCase() &&
              Number(n.ability) === Number(ability),
          )
          .map((n) => ({
            ...n,
            metadata: {
              ...n.metadata,
              positionImg: this.resolveImageUrl(n.metadata.positionImg),
              aimImg: this.resolveImageUrl(n.metadata.aimImg),
            },
          }));
        return { data: filteredNades, error: null };
      }),
    );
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

  /** Creates an object URL for the blob, revoking any previous one for the same path. */
  private cacheImage(path: string, blob: Blob): void {
    const previous = this.imageUrlCache.get(path);
    if (previous) URL.revokeObjectURL(previous);
    this.imageUrlCache.set(path, URL.createObjectURL(blob));
  }

  private resolveImageUrl(ref: string): string {
    if (!ref.startsWith(LOCAL_IMAGE_PREFIX)) {
      // Legacy entries stored a `blob:` URL, which is invalid after a reload.
      return ref.startsWith('blob:') ? PLACEHOLDER_IMAGE : ref;
    }
    return this.imageUrlCache.get(ref.slice(LOCAL_IMAGE_PREFIX.length)) ?? PLACEHOLDER_IMAGE;
  }

  private getLocalNades(): Nade[] {
    const data = localStorage.getItem(this.NADES_KEY);
    return data ? (JSON.parse(data) as Nade[]) : [];
  }

  private saveLocalNades(nades: Nade[]): void {
    localStorage.setItem(this.NADES_KEY, JSON.stringify(nades));
  }
}
