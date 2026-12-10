import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Category, Recipe, RecipeFilter } from '../models/recipe.model';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthService);

  readonly recipes = signal<Recipe[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);

  readonly filter = signal<RecipeFilter>({
    search: '',
    categoryId: '',
    difficulty: '',
    maxTime: null
  });

  readonly featuredRecipes = computed(() => this.recipes().filter(r => r.isFeatured).slice(0, 4));
  readonly popularRecipes = computed(() => this.recipes().filter(r => r.isPopular).slice(0, 4));
  readonly recentRecipes = computed(() =>
    [...this.recipes()]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4)
  );

  readonly myRecipes = computed(() => {
    const uid = this.auth.currentUser()?.id;
    if (!uid) return [];
    return this.recipes().filter(r => r.authorId === uid);
  });

  readonly filteredRecipes = computed(() => {
    const f = this.filter();
    const term = f.search.trim().toLowerCase();
    return this.recipes().filter(r => {
      const matchesSearch =
        !term ||
        r.title.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term) ||
        r.ingredients.some(i => i.name.toLowerCase().includes(term));

      const matchesCategory = !f.categoryId || r.categoryId === f.categoryId;
      const matchesDifficulty = !f.difficulty || r.difficulty === f.difficulty;
      const matchesTime = f.maxTime === null || r.prepTimeMinutes <= f.maxTime;

      return matchesSearch && matchesCategory && matchesDifficulty && matchesTime;
    });
  });

  readonly categoryCounts = computed(() => {
    const counts: Record<string, number> = {};
    for (const r of this.recipes()) {
      counts[r.categoryId] = (counts[r.categoryId] ?? 0) + 1;
    }
    return counts;
  });

  constructor() {
    this.loadInitialData();
  }

  async loadInitialData(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const [cats, recs] = await Promise.all([
        firstValueFrom(this.http.get<Category[]>(`${API_BASE_URL}/categories`)),
        firstValueFrom(this.http.get<Recipe[]>(`${API_BASE_URL}/recipes`))
      ]);
      this.categories.set(cats);
      this.recipes.set(recs);
    } catch {
      this.error.set('No se pudo conectar con el servidor de recetas.');
    } finally {
      this.loading.set(false);
    }
  }

  setFilter(partial: Partial<RecipeFilter>): void {
    this.filter.update(curr => ({ ...curr, ...partial }));
  }

  resetFilters(): void {
    this.filter.set({ search: '', categoryId: '', difficulty: '', maxTime: null });
  }

  getById(id: string): Recipe | undefined {
    return this.recipes().find(r => r.id === id);
  }

  async createRecipe(
    data: Omit<Recipe, 'id' | 'authorId' | 'authorName' | 'createdAt' | 'updatedAt' | 'isFeatured' | 'isPopular' | 'isSeed'>
  ): Promise<Recipe | null> {
    try {
      const created = await firstValueFrom(this.http.post<Recipe>(`${API_BASE_URL}/recipes`, data));
      this.recipes.update(list => [created, ...list]);
      this.toast.success(`Receta "${created.title}" publicada con éxito.`);
      return created;
    } catch {
      this.toast.error('No se pudo guardar la receta.');
      return null;
    }
  }

  async updateRecipe(id: string, changes: Partial<Recipe>): Promise<boolean> {
    try {
      const updated = await firstValueFrom(this.http.put<Recipe>(`${API_BASE_URL}/recipes/${id}`, changes));
      this.recipes.update(list => list.map(r => (r.id === id ? updated : r)));
      this.toast.success('Receta actualizada correctamente.');
      return true;
    } catch {
      this.toast.error('Error al actualizar la receta.');
      return false;
    }
  }

  async deleteRecipe(id: string): Promise<boolean> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/recipes/${id}`));
      this.recipes.update(list => list.filter(r => r.id !== id));
      this.toast.success('Receta eliminada.');
      return true;
    } catch {
      this.toast.error('No se pudo eliminar la receta.');
      return false;
    }
  }

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('image', file);
    const res = await firstValueFrom(this.http.post<{ url: string }>(`${API_BASE_URL}/upload`, formData));
    return res.url;
  }

  async addCategory(name: string, description: string, icon = '✨'): Promise<boolean> {
    try {
      const created = await firstValueFrom(
        this.http.post<Category>(`${API_BASE_URL}/categories`, { name, description, icon })
      );
      this.categories.update(list => [...list, created]);
      this.toast.success('Categoría creada.');
      return true;
    } catch (err: any) {
      this.toast.error(err?.error?.message || 'No se pudo crear la categoría.');
      return false;
    }
  }

  async deleteCategory(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/categories/${id}`));
      this.categories.update(list => list.filter(c => c.id !== id));
      this.toast.success('Categoría eliminada.');
    } catch {
      this.toast.error('No se pudo eliminar la categoría.');
    }
  }

  async restoreDemoContent(): Promise<void> {
    try {
      await firstValueFrom(this.http.post(`${API_BASE_URL}/admin/restore-demo`, {}));
      await this.loadInitialData();
      this.toast.success('Catálogo de recetas restaurado.');
    } catch {
      this.toast.error('Error al restaurar el catálogo.');
    }
  }
}
