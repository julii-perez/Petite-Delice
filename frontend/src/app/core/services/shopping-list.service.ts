import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { ShoppingItem } from '../models/pantry.model';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class ShoppingListService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly items = signal<ShoppingItem[]>([]);
  readonly pendingCount = computed(() => this.items().filter(i => !i.purchased).length);
  readonly completedCount = computed(() => this.items().filter(i => i.purchased).length);

  readonly groupedItems = computed(() => {
    const groups: Record<string, ShoppingItem[]> = {};
    for (const item of this.items()) {
      const cat = item.category || 'General';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }
    return Object.entries(groups).map(([category, items]) => ({ category, items }));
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
      const list = await firstValueFrom(this.http.get<ShoppingItem[]>(`${API_BASE_URL}/shopping`));
      this.items.set(list);
    } catch {
      this.items.set([]);
    }
  }

  async addItem(name: string, quantity: string, unit: string, category = 'Despensa'): Promise<void> {
    if (!name.trim()) return;
    try {
      const created = await firstValueFrom(
        this.http.post<ShoppingItem>(`${API_BASE_URL}/shopping`, { name, quantity, unit, category })
      );
      this.items.update(list => [created, ...list]);
      this.toast.success(`"${created.name}" añadido a la lista de compras.`);
    } catch {
      this.toast.error('No se pudo agregar el producto.');
    }
  }

  async addMultipleMissing(names: string[]): Promise<void> {
    if (names.length === 0) return;
    try {
      const res = await firstValueFrom(this.http.post<{ added: number }>(`${API_BASE_URL}/shopping/bulk`, { names }));
      await this.load();
      if (res.added > 0) {
        this.toast.success(`Se agregaron ${res.added} ingredientes a tu lista de compras.`);
      } else {
        this.toast.info('Esos ingredientes ya están en tu lista de compras.');
      }
    } catch {
      this.toast.error('No se pudieron agregar los ingredientes.');
    }
  }

  async togglePurchased(id: string): Promise<void> {
    try {
      const updated = await firstValueFrom(this.http.patch<ShoppingItem>(`${API_BASE_URL}/shopping/${id}/toggle`, {}));
      this.items.update(list => list.map(i => (i.id === id ? updated : i)));
    } catch {
      this.toast.error('No se pudo actualizar el estado.');
    }
  }

  async removeItem(id: string): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/shopping/${id}`));
      this.items.update(list => list.filter(i => i.id !== id));
    } catch {
      this.toast.error('No se pudo eliminar el producto.');
    }
  }

  async clearPurchased(): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/shopping/purchased/clear`));
      this.items.update(list => list.filter(i => !i.purchased));
      this.toast.info('Productos comprados eliminados.');
    } catch {
      this.toast.error('No se pudo limpiar la lista.');
    }
  }
}
