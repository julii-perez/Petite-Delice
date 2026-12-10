import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { AppNotification } from '../models/pantry.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  readonly notifications = signal<AppNotification[]>([]);
  readonly unreadCount = computed(() => this.notifications().filter(n => !n.read).length);

  constructor() {
    effect(
      () => {
        if (this.auth.isAuthenticated()) {
          this.load();
        } else {
          this.notifications.set([]);
        }
      },
      { allowSignalWrites: true }
    );
  }

  async load(): Promise<void> {
    try {
      const list = await firstValueFrom(this.http.get<AppNotification[]>(`${API_BASE_URL}/notifications`));
      this.notifications.set(list);
    } catch {
      this.notifications.set([]);
    }
  }

  async markAllAsRead(): Promise<void> {
    try {
      await firstValueFrom(this.http.post(`${API_BASE_URL}/notifications/read-all`, {}));
      this.notifications.update(list => list.map(n => ({ ...n, read: true })));
    } catch {
      // silent
    }
  }
}
