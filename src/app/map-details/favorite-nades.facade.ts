import { Injectable, signal } from '@angular/core';

export const FAVORITE_NADES_KEY = 'valonades.favorite-nades';

/** The user's favorite lineups (by nade id), persisted only in this browser. */
@Injectable({ providedIn: 'root' })
export class FavoriteNadesFacade {
  private readonly ids = signal<ReadonlySet<string>>(new Set(this.read()));

  readonly favoriteIds = this.ids.asReadonly();

  toggle(nadeId: string): void {
    const next = new Set(this.ids());
    if (next.has(nadeId)) {
      next.delete(nadeId);
    } else {
      next.add(nadeId);
    }
    this.ids.set(next);
    this.save(next);
  }

  private read(): string[] {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(FAVORITE_NADES_KEY) ?? '[]');
      return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }

  private save(ids: ReadonlySet<string>): void {
    try {
      localStorage.setItem(FAVORITE_NADES_KEY, JSON.stringify([...ids]));
    } catch (error) {
      // Storage can be full or blocked; favorites still apply for this session.
      console.error(error);
    }
  }
}
