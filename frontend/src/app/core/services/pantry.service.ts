import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { PantryItem } from '../models/pantry.model';
import { Recipe } from '../models/recipe.model';
import { AuthService } from './auth.service';
import { RecipeService } from './recipe.service';
import { ToastService } from './toast.service';

export interface PantryRecipeMatch {
  recipe: Recipe;
  matchedCount: number;
  totalCount: number;
  matchPercent: number;
  missingIngredients: string[];
}

@Injectable({ providedIn: 'root' })
export class PantryService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly recipeService = inject(RecipeService);
  private readonly toast = inject(ToastService);

  readonly items = signal<PantryItem[]>([]);
  readonly itemCount = computed(() => this.items().length);

  readonly recipeMatches = computed<PantryRecipeMatch[]>(() => {
    const pantryNames = this.items().map(i => i.name.trim().toLowerCase());
    if (pantryNames.length === 0) return [];

    return this.recipeService
      .recipes()
      .map(recipe => {
        const missing: string[] = [];
        let matched = 0;

        for (const ing of recipe.ingredients) {
          const ingLower = ing.name.toLowerCase();
          const hasIt = pantryNames.some(p => ingLower.includes(p) || p.includes(ingLower));
          if (hasIt) matched++;
          else missing.push(ing.name);
        }

        const total = recipe.ingredients.length || 1;
        return {
          recipe,
          matchedCount: matched,
          totalCount: recipe.ingredients.length,
          matchPercent: Math.round((matched / total) * 100),
          missingIngredients: missing
        };
      })
      .filter(m => m.matchedCount > 0)
      .sort((a, b) => b.matchPercent - a.matchPercent);
  });

  constructor() {
    effect(
      () => {
        if (this.auth.isAuthenticated()) {
          this.load();
        } else {
          this.items.set([]);
        }
      },
      { allowSignalWrites: true }
    );
  }

  async load(): Promise<void> {
    try {
      const list = await firstValueFrom(this.http.get<PantryItem[]>(`${API_BASE_URL}/pantry`));
      this.items.set(list);
    } catch {
      this.items.set([]);
    }
  }

  async addItem(name: string, quantity: string, unit: string): Promise<void> {
    if (!name.trim()) return;
    try {
      await firstValueFrom(this.http.post(`${API_BASE_URL}/pantry`, { name, quantity, unit }));
      await this.load();
      this.toast.success(`"${name.trim()}" agregado a tu despensa.`);
    } catch {
      this.toast.error('No se pudo agregar el ingrediente.');
    }
  }

  async updateItem(id: string, quantity: string, unit: string): Promise<void> {
    try {
      const updated = await firstValueFrom(this.http.put<PantryItem>(`${API_BASE_URL}/pantry/${id}`, { quantity, unit }));
      this.items.update(list => list.map(i => (i.id === id ? updated : i)));
      this.toast.success('Ingrediente actualizado.');
    } catch {
      this.toast.error('No se pudo actualizar.');
    }
  }

  async removeItem(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/pantry/${id}`));
      this.items.update(list => list.filter(i => i.id !== id));
      this.toast.info('Ingrediente eliminado de la despensa.');
    } catch {
      this.toast.error('No se pudo eliminar.');
    }
  }
}
