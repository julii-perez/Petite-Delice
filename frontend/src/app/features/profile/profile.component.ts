import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { BackupService } from '../../core/services/backup.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { RecipeService } from '../../core/services/recipe.service';
import { ToastService } from '../../core/services/toast.service';
import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, RecipeCardComponent, ImageFallbackDirective],
  template: `
    @if (auth.currentUser(); as user) {
      <div class="profile-page pd-animate-in">
        <div class="page-head">
          <h1>Mi perfil</h1>
          <button type="button" class="pd-btn pd-btn-danger pd-btn-sm" (click)="auth.logout()">Cerrar sesión</button>
        </div>

        <div class="profile-grid">
          <section class="pd-card profile-card">
            <div class="avatar-row">
              <img [src]="user.avatarUrl" [alt]="user.fullName" appImageFallback="assets/images/avatar-default.svg" />
              <div>
                <h2>{{ user.fullName }}</h2>
                <span class="pd-badge pd-badge-pink">&#64;{{ user.username }} · {{ user.role === 'admin' ? 'Administrador' : 'Miembro' }}</span>
                <div class="upload-wrap">
                  <label class="pd-btn pd-btn-secondary pd-btn-sm upload-btn">
                    Cambiar foto
                    <input type="file" accept="image/*" hidden (change)="onAvatarChange($event)" />
                  </label>
                </div>
              </div>
            </div>

            <form [formGroup]="form" (ngSubmit)="saveProfile()">
              <div class="pd-field">
                <label class="pd-label">Nombre completo</label>
                <input type="text" class="pd-input" formControlName="fullName" />
              </div>
              <div class="pd-field">
                <label class="pd-label">Correo electrónico</label>
                <input type="email" class="pd-input" formControlName="email" />
              </div>
              <div class="pd-field">
                <label class="pd-label">Biografía gastronómica</label>
                <textarea rows="2" class="pd-textarea" formControlName="bio"></textarea>
              </div>
              <button type="submit" class="pd-btn pd-btn-primary" [disabled]="form.invalid">Guardar perfil</button>
            </form>
          </section>

          <section class="pd-card backup-card">
            <h2>Mi actividad culinaria</h2>
            <p class="note">
              Consulta el resumen de tu recetario personal y descarga una copia de tus recetas, favoritos y despensa en formato JSON.
            </p>

            <div class="stats-mini">
              <div class="mini-box">
                <strong>{{ recipeService.myRecipes().length }}</strong>
                <span>Recetas creadas</span>
              </div>
              <div class="mini-box">
                <strong>{{ favorites.favoriteCount() }}</strong>
                <span>Favoritos</span>
              </div>
            </div>

            <button type="button" class="pd-btn pd-btn-lavender" (click)="backup.exportBackup()">
              ⬇ Exportar mis datos (.json)
            </button>
          </section>
        </div>

        <section class="my-recipes">
          <div class="subhead">
            <h2>Mis recetas creadas</h2>
            <a routerLink="/app/crear-receta" class="pd-btn pd-btn-primary pd-btn-sm">+ Nueva receta</a>
          </div>
          @if (recipeService.myRecipes().length === 0) {
            <p class="muted">Aún no has creado recetas propias.</p>
          } @else {
            <div class="recipe-grid">
              @for (r of recipeService.myRecipes(); track r.id) {
                <app-recipe-card [recipe]="r" />
              }
            </div>
          }
        </section>
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
    .page-head h1 { font-size: 2.15rem; margin: 0; }
    .profile-grid { display: grid; grid-template-columns: 1.2fr 0.9fr; gap: 1.25rem; margin-bottom: 2rem; }
    .profile-card, .backup-card { padding: 1.5rem; }
    .avatar-row { display: flex; gap: 1rem; align-items: center; margin-bottom: 1.25rem; }
    .avatar-row img { width: 76px; height: 76px; border-radius: 50%; object-fit: cover; border: 3px solid var(--pd-pastel-pink); }
    .avatar-row h2 { font-size: 1.55rem; margin: 0 0 0.25rem; }
    .upload-wrap { margin-top: 0.5rem; }
    .upload-btn { cursor: pointer; }
    .note { font-size: 0.88rem; color: var(--pd-brown-700); }
    .stats-mini { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin: 1.1rem 0; }
    .mini-box { background: var(--pd-cream); border-radius: 12px; padding: 0.9rem; display: flex; flex-direction: column; }
    .mini-box strong { font-size: 1.55rem; font-family: var(--pd-font-display); }
    .mini-box span { font-size: 0.8rem; color: var(--pd-brown-700); }
    .subhead { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .subhead h2 { font-size: 1.65rem; margin: 0; }
    .recipe-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.25rem; }
    .muted { color: var(--pd-brown-500); }
    @media (max-width: 860px) { .profile-grid { grid-template-columns: 1fr; } }
  `]
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);
  readonly recipeService = inject(RecipeService);
  readonly favorites = inject(FavoritesService);
  readonly backup = inject(BackupService);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    bio: ['']
  });

  ngOnInit(): void {
    const u = this.auth.currentUser();
    if (u) {
      this.form.patchValue({ fullName: u.fullName, email: u.email, bio: u.bio ?? '' });
    }
  }

  saveProfile(): void {
    if (this.form.invalid) return;
    this.auth.updateCurrentProfile(this.form.getRawValue());
  }

  async onAvatarChange(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      this.toast.warning('Elige una foto menor a 3 MB.');
      return;
    }
    try {
      const url = await this.recipeService.uploadImage(file);
      await this.auth.updateCurrentProfile({ avatarUrl: url });
    } catch {
      this.toast.error('No se pudo actualizar la foto de perfil.');
    }
  }
}
