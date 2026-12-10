import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { LoginPayload, RegisterPayload, User, UserRole } from '../models/user.model';
import { StorageService } from './storage.service';
import { ToastService } from './toast.service';

const TOKEN_KEY = 'pd_token';
const USER_CACHE_KEY = 'pd_user_cache';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  private readonly currentUserSignal = signal<User | null>(
    this.storage.getItem<User | null>(USER_CACHE_KEY, null)
  );
  readonly users = signal<User[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly currentUser = computed(() => this.currentUserSignal());
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null && !!localStorage.getItem(TOKEN_KEY));
  readonly isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');

  constructor() {
    if (localStorage.getItem(TOKEN_KEY)) {
      this.refreshSession();
    }
  }

  async refreshSession(): Promise<void> {
    try {
      const res = await firstValueFrom(this.http.get<{ user: User }>(`${API_BASE_URL}/auth/me`));
      this.currentUserSignal.set(res.user);
      this.storage.setItem(USER_CACHE_KEY, res.user);
    } catch {
      this.clearSession();
    }
  }

  async login(payload: LoginPayload): Promise<boolean> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const res = await firstValueFrom(
        this.http.post<{ token: string; user: User }>(`${API_BASE_URL}/auth/login`, payload)
      );
      localStorage.setItem(TOKEN_KEY, res.token);
      this.currentUserSignal.set(res.user);
      this.storage.setItem(USER_CACHE_KEY, res.user);
      this.toast.success(`¡Bienvenida de nuevo, ${res.user.fullName.split(' ')[0]}!`);
      await this.router.navigate(['/app/inicio']);
      return true;
    } catch (err: any) {
      this.error.set(err?.error?.message || 'No fue posible iniciar sesión. Verifica que el servidor esté activo.');
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  async register(payload: RegisterPayload): Promise<boolean> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const res = await firstValueFrom(
        this.http.post<{ token: string; user: User }>(`${API_BASE_URL}/auth/register`, payload)
      );
      localStorage.setItem(TOKEN_KEY, res.token);
      this.currentUserSignal.set(res.user);
      this.storage.setItem(USER_CACHE_KEY, res.user);
      this.toast.success('¡Cuenta creada con éxito! Bienvenida a Petite Délice.');
      await this.router.navigate(['/app/inicio']);
      return true;
    } catch (err: any) {
      this.error.set(err?.error?.message || 'No fue posible completar el registro.');
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  async resetPassword(email: string, username: string, newPassword: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${API_BASE_URL}/auth/reset-password`, { email, username, newPassword })
      );
      this.toast.success('Contraseña actualizada. Ya puedes iniciar sesión.');
      return true;
    } catch (err: any) {
      this.toast.error(err?.error?.message || 'No se pudo restablecer la contraseña.');
      return false;
    }
  }

  async updateCurrentProfile(changes: Partial<Pick<User, 'fullName' | 'email' | 'bio' | 'avatarUrl'>>): Promise<boolean> {
    try {
      const res = await firstValueFrom(
        this.http.put<{ user: User }>(`${API_BASE_URL}/auth/profile`, changes)
      );
      this.currentUserSignal.set(res.user);
      this.storage.setItem(USER_CACHE_KEY, res.user);
      this.toast.success('Perfil actualizado correctamente.');
      return true;
    } catch (err: any) {
      this.toast.error(err?.error?.message || 'No se pudo actualizar el perfil.');
      return false;
    }
  }

  async loadAllUsers(): Promise<void> {
    try {
      const list = await firstValueFrom(this.http.get<User[]>(`${API_BASE_URL}/admin/users`));
      this.users.set(list);
    } catch {
      this.toast.error('No se pudieron cargar los usuarios.');
    }
  }

  async toggleUserRole(userId: string, role: UserRole): Promise<void> {
    try {
      await firstValueFrom(this.http.patch(`${API_BASE_URL}/admin/users/${userId}/role`, { role }));
      this.users.update(list => list.map(u => (u.id === userId ? { ...u, role } : u)));
      this.toast.info('Rol de usuario actualizado.');
    } catch {
      this.toast.error('No se pudo actualizar el rol.');
    }
  }

  async deleteUser(userId: string): Promise<boolean> {
    try {
      await firstValueFrom(this.http.delete(`${API_BASE_URL}/admin/users/${userId}`));
      this.users.update(list => list.filter(u => u.id !== userId));
      this.toast.success('Usuario eliminado.');
      return true;
    } catch (err: any) {
      this.toast.error(err?.error?.message || 'No se pudo eliminar el usuario.');
      return false;
    }
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.storage.removeItem(USER_CACHE_KEY);
    this.currentUserSignal.set(null);
  }

  logout(): void {
    this.clearSession();
    this.toast.info('Has cerrado sesión.');
    this.router.navigate(['/auth/login']);
  }
}
