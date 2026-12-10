import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { AuthService } from './auth.service';
import { RecipeService } from './recipe.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly recipeService = inject(RecipeService);
  private readonly toast = inject(ToastService);

  private readonly favoriteIdsSignal = signal<string[]>([]);

  readonly favoriteIds = computed(() => this.favoriteIdsSignal());
  readonly favoriteCount = computed(() => this.favoriteRecipes().length);
  readonly favoriteRecipes = computed(() => {
    const ids = new Set(this.favoriteIdsSignal());
    return this.recipeService.recipes().filter(r => ids.has(r.id));
  });

  constructor() {
    effect(
      () => {
        if (this.auth.isAuthenticated()) {
          this.load();
        } else {
          this.favoriteIdsSignal.set([]);
        }
      },
      { allowSignalWrites: true }
    );
  }

  async load(): Promise<void> {
    try {
      const ids = await firstValueFrom(this.http.get<string[]>(`${API_BASE_URL}/favorites`));
      this.favoriteIdsSignal.set(ids);
    } catch {
      this.favoriteIdsSignal.set([]);
    }
  }

  isFavorite(recipeId: string): boolean {
    return this.favoriteIdsSignal().includes(recipeId);
  }

  async toggle(recipeId: string): Promise<void> {
    if (!this.auth.isAuthenticated()) {
      this.toast.warning('Inicia sesión para guardar favoritos.');
      return;
    }
    try {
      const res = await firstValueFrom(
        this.http.post<{ saved: boolean }>(`${API_BASE_URL}/favorites/toggle`, { recipeId })
      );
      if (res.saved) {
        this.favoriteIdsSignal.update(ids => [...ids, recipeId]);
        this.toast.success('Receta guardada en favoritos.');
      } else {
        this.favoriteIdsSignal.update(ids => ids.filter(id => id !== recipeId));
        this.toast.info('Receta eliminada de favoritos.');
      }
    } catch {
      this.toast.error('No se pudo actualizar favoritos.');
    }
  }
}
