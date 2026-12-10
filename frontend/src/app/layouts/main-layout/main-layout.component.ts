import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { NotificationService } from '../../core/services/notification.service';
import { ShoppingListService } from '../../core/services/shopping-list.service';
import { LogoComponent } from '../../shared/components/logo/logo.component';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LogoComponent, ImageFallbackDirective],
  template: `
    <div class="app-shell">
      <aside class="sidebar" [class.open]="mobileMenuOpen()">
        <div class="sidebar-top">
          <a routerLink="/app/inicio" (click)="closeMobile()">
            <app-logo [compact]="true" />
          </a>
          <button type="button" class="close-mobile" (click)="closeMobile()" aria-label="Cerrar menú">×</button>
        </div>

        <nav class="nav-links" aria-label="Navegación principal">
          <a routerLink="/app/inicio" routerLinkActive="active" (click)="closeMobile()">
            <span>🏠</span> Panel principal
          </a>
          <a routerLink="/app/recetario" routerLinkActive="active" (click)="closeMobile()">
            <span>📖</span> Recetario
          </a>
          <a routerLink="/app/categorias" routerLinkActive="active" (click)="closeMobile()">
            <span>🧁</span> Categorías
          </a>
          <a routerLink="/app/favoritos" routerLinkActive="active" (click)="closeMobile()">
            <span>♥</span> Favoritos
            <span class="nav-badge">{{ favorites.favoriteCount() }}</span>
          </a>
          <a routerLink="/app/crear-receta" routerLinkActive="active" (click)="closeMobile()">
            <span>✨</span> Crear receta
          </a>
          <a routerLink="/app/despensa" routerLinkActive="active" (click)="closeMobile()">
            <span>🧺</span> Mi despensa
          </a>
          <a routerLink="/app/lista-compras" routerLinkActive="active" (click)="closeMobile()">
            <span>🛒</span> Lista de compras
            @if (shopping.pendingCount() > 0) {
              <span class="nav-badge lavender">{{ shopping.pendingCount() }}</span>
            }
          </a>
          <a routerLink="/app/perfil" routerLinkActive="active" (click)="closeMobile()">
            <span>👤</span> Mi perfil
          </a>
          @if (auth.isAdmin()) {
            <a routerLink="/app/admin" routerLinkActive="active" (click)="closeMobile()" class="admin-link">
              <span>⚙️</span> Administración
            </a>
          }
        </nav>

        <div class="sidebar-footer">
          @if (auth.currentUser(); as user) {
            <a routerLink="/app/perfil" class="user-mini" (click)="closeMobile()">
              <img [src]="user.avatarUrl" [alt]="user.fullName" appImageFallback="assets/images/avatar-default.svg" />
              <div class="user-meta">
                <strong>{{ user.fullName }}</strong>
                <small>&#64;{{ user.username }}</small>
              </div>
            </a>
          }
          <button type="button" class="pd-btn pd-btn-secondary pd-btn-sm full-btn" (click)="auth.logout()">
            Cerrar sesión
          </button>
        </div>
      </aside>

      @if (mobileMenuOpen()) {
        <div class="mobile-backdrop" (click)="closeMobile()"></div>
      }

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button type="button" class="menu-toggle" (click)="mobileMenuOpen.set(true)" aria-label="Abrir menú">
              ☰
            </button>
            <span class="welcome-tag">Cocina salada &amp; Repostería artesanal</span>
          </div>

          <div class="topbar-actions">
            <div class="notif-wrapper">
              <button
                type="button"
                class="icon-btn"
                (click)="notifOpen.set(!notifOpen())"
                aria-label="Notificaciones">
                🔔
                @if (notifications.unreadCount() > 0) {
                  <span class="dot">{{ notifications.unreadCount() }}</span>
                }
              </button>

              @if (notifOpen()) {
                <div class="notif-dropdown pd-card pd-animate-in">
                  <div class="notif-head">
                    <strong>Notificaciones</strong>
                    <button type="button" class="link-btn" (click)="notifications.markAllAsRead()">Marcar leídas</button>
                  </div>
                  @if (notifications.notifications().length === 0) {
                    <p class="notif-empty">No tienes notificaciones pendientes.</p>
                  } @else {
                    <div class="notif-list">
                      @for (n of notifications.notifications(); track n.id) {
                        <div class="notif-item" [class.unread]="!n.read">
                          <strong>{{ n.title }}</strong>
                          <p>{{ n.message }}</p>
                        </div>
                      }
                    </div>
                  }
                </div>
              }
            </div>

            <a routerLink="/app/crear-receta" class="pd-btn pd-btn-primary pd-btn-sm">+ Nueva receta</a>
          </div>
        </header>

        <main class="page-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .app-shell { display: grid; grid-template-columns: 265px 1fr; min-height: 100vh; }
    .sidebar {
      background: var(--pd-warm-white);
      border-right: 1px solid rgba(216, 199, 192, 0.45);
      padding: 1.4rem 1rem;
      display: flex; flex-direction: column;
      position: sticky; top: 0; height: 100vh; z-index: 1200;
    }
    .sidebar-top {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 0.4rem 1.25rem; border-bottom: 1px solid var(--pd-beige);
    }
    .close-mobile { display: none; background: none; border: none; font-size: 1.6rem; cursor: pointer; color: var(--pd-brown-700); }
    .nav-links { display: flex; flex-direction: column; gap: 0.28rem; margin-top: 1.1rem; flex: 1; overflow-y: auto; }
    .nav-links a {
      display: flex; align-items: center; gap: 0.7rem;
      padding: 0.68rem 0.9rem; border-radius: 12px;
      color: var(--pd-brown-700); font-weight: 500; font-size: 0.92rem;
    }
    .nav-links a:hover { background: var(--pd-pastel-pink-soft); color: var(--pd-brown-900); }
    .nav-links a.active { background: var(--pd-pastel-pink); color: var(--pd-brown-900); font-weight: 600; }
    .nav-badge {
      margin-left: auto; background: var(--pd-warm-white); color: var(--pd-dusty-rose-hover);
      padding: 0.1rem 0.5rem; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
    }
    .nav-badge.lavender { background: var(--pd-lavender); color: var(--pd-info-text); }
    .admin-link { margin-top: 0.5rem; border-top: 1px dashed var(--pd-beige-dark); padding-top: 0.85rem !important; }
    .sidebar-footer { border-top: 1px solid var(--pd-beige); padding-top: 1rem; display: flex; flex-direction: column; gap: 0.75rem; }
    .user-mini { display: flex; align-items: center; gap: 0.65rem; padding: 0.35rem; border-radius: 12px; }
    .user-mini:hover { background: var(--pd-cream); }
    .user-mini img { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; border: 2px solid var(--pd-pastel-pink); }
    .user-meta { display: flex; flex-direction: column; line-height: 1.2; overflow: hidden; }
    .user-meta strong { font-size: 0.86rem; color: var(--pd-brown-900); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-meta small { font-size: 0.75rem; color: var(--pd-brown-500); }
    .full-btn { width: 100%; }
    .main-area { display: flex; flex-direction: column; min-width: 0; }
    .topbar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0.9rem 1.75rem; background: rgba(253, 248, 245, 0.88);
      backdrop-filter: blur(8px); border-bottom: 1px solid rgba(216, 199, 192, 0.35);
      position: sticky; top: 0; z-index: 900;
    }
    .topbar-left { display: flex; align-items: center; gap: 0.75rem; }
    .menu-toggle {
      display: none; background: var(--pd-warm-white); border: 1px solid var(--pd-beige-dark);
      border-radius: 10px; padding: 0.4rem 0.65rem; font-size: 1.15rem; cursor: pointer;
    }
    .welcome-tag { font-size: 0.82rem; font-weight: 600; color: var(--pd-brown-500); letter-spacing: 0.02em; }
    .topbar-actions { display: flex; align-items: center; gap: 0.85rem; }
    .notif-wrapper { position: relative; }
    .icon-btn {
      position: relative; background: var(--pd-warm-white); border: 1px solid var(--pd-beige-dark);
      width: 38px; height: 38px; border-radius: 50%; cursor: pointer; font-size: 1rem;
    }
    .dot {
      position: absolute; top: -4px; right: -4px; background: var(--pd-dusty-rose);
      color: #fff; font-size: 0.68rem; font-weight: 700; min-width: 18px; height: 18px;
      border-radius: 99px; display: grid; place-items: center;
    }
    .notif-dropdown { position: absolute; right: 0; top: 46px; width: 310px; padding: 1rem; z-index: 1500; }
    .notif-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem; }
    .link-btn { background: none; border: none; color: var(--pd-dusty-rose-hover); font-size: 0.78rem; cursor: pointer; font-weight: 600; }
    .notif-list { max-height: 260px; overflow-y: auto; display: flex; flex-direction: column; gap: 0.5rem; }
    .notif-item { padding: 0.6rem; border-radius: 10px; background: var(--pd-cream); font-size: 0.82rem; }
    .notif-item.unread { border-left: 3px solid var(--pd-dusty-rose); background: var(--pd-pastel-pink-soft); }
    .notif-item p { margin: 0.2rem 0 0; color: var(--pd-brown-700); }
    .notif-empty { font-size: 0.84rem; color: var(--pd-brown-500); margin: 0.5rem 0; }
    .page-content { padding: 1.75rem; max-width: 1280px; width: 100%; margin: 0 auto; }
    .mobile-backdrop { display: none; }
    @media (max-width: 960px) {
      .app-shell { grid-template-columns: 1fr; }
      .sidebar { position: fixed; left: -280px; width: 265px; transition: left 0.25s ease; }
      .sidebar.open { left: 0; }
      .close-mobile, .menu-toggle { display: inline-flex; }
      .mobile-backdrop { display: block; position: fixed; inset: 0; background: rgba(66, 47, 43, 0.3); z-index: 1100; }
      .page-content { padding: 1.15rem; }
      .welcome-tag { display: none; }
    }
  `]
})
export class MainLayoutComponent {
  readonly auth = inject(AuthService);
  readonly favorites = inject(FavoritesService);
  readonly shopping = inject(ShoppingListService);
  readonly notifications = inject(NotificationService);

  readonly mobileMenuOpen = signal(false);
  readonly notifOpen = signal(false);

  closeMobile(): void {
    this.mobileMenuOpen.set(false);
  }
}
