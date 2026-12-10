import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { RecipeService } from '../../core/services/recipe.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="admin-page pd-animate-in">
      <div class="page-head">
        <div>
          <h1>Panel de administración</h1>
          <p>Gestiona el catálogo de recetas, categorías y usuarios registrados.</p>
        </div>
        <button type="button" class="pd-btn pd-btn-secondary pd-btn-sm" (click)="restoreDemo()">
          ↺ Restaurar catálogo inicial
        </button>
      </div>

      <div class="admin-grid">
        <section class="pd-card box">
          <h2>Categorías ({{ recipeService.categories().length }})</h2>
          <form class="cat-form" (ngSubmit)="addCategory()">
            <input type="text" class="pd-input" [(ngModel)]="catName" name="catName" placeholder="Nueva categoría" required />
            <input type="text" class="pd-input icon-in" [(ngModel)]="catIcon" name="catIcon" placeholder="🍰" />
            <button type="submit" class="pd-btn pd-btn-primary pd-btn-sm">Añadir</button>
          </form>
          <div class="list">
            @for (cat of recipeService.categories(); track cat.id) {
              <div class="row">
                <span>{{ cat.icon }} <strong>{{ cat.name }}</strong></span>
                @if (!cat.isSystem) {
                  <button type="button" class="pd-btn pd-btn-danger pd-btn-sm" (click)="recipeService.deleteCategory(cat.id)">Eliminar</button>
                } @else {
                  <span class="pd-badge pd-badge-beige">Principal</span>
                }
              </div>
            }
          </div>
        </section>

        <section class="pd-card box">
          <h2>Usuarios registrados ({{ auth.users().length }})</h2>
          <div class="list">
            @for (u of auth.users(); track u.id) {
              <div class="row">
                <div>
                  <strong>{{ u.fullName }}</strong>
                  <small class="sub">{{ u.email }} · &#64;{{ u.username }}</small>
                </div>
                <div class="row-actions">
                  <button
                    type="button"
                    class="pd-btn pd-btn-lavender pd-btn-sm"
                    (click)="auth.toggleUserRole(u.id, u.role === 'admin' ? 'user' : 'admin')">
                    {{ u.role === 'admin' ? 'Admin' : 'Usuario' }}
                  </button>
                  <button
                    type="button"
                    class="pd-btn pd-btn-danger pd-btn-sm"
                    [disabled]="u.id === auth.currentUser()?.id"
                    (click)="deleteUser(u.id, u.fullName)">
                    ✕
                  </button>
                </div>
              </div>
            }
          </div>
        </section>
      </div>

      <section class="pd-card box" style="margin-top: 1.25rem;">
        <h2>Catálogo de recetas ({{ recipeService.recipes().length }})</h2>
        <div class="list">
          @for (r of recipeService.recipes(); track r.id) {
            <div class="row">
              <div>
                <strong>{{ r.title }}</strong>
                <small class="sub">{{ r.categoryName }} · {{ r.authorName }}</small>
              </div>
              <button type="button" class="pd-btn pd-btn-danger pd-btn-sm" (click)="deleteRecipe(r.id, r.title)">
                Eliminar
              </button>
            </div>
          }
        </div>
      </section>
    </div>
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.25rem; }
    .page-head h1 { font-size: 2.15rem; margin-bottom: 0.2rem; }
    .page-head p { margin: 0; color: var(--pd-brown-700); }
    .admin-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
    .box { padding: 1.35rem; }
    .box h2 { font-size: 1.45rem; margin-bottom: 0.9rem; }
    .cat-form { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
    .icon-in { max-width: 65px; text-align: center; }
    .list { display: flex; flex-direction: column; gap: 0.55rem; max-height: 360px; overflow-y: auto; }
    .row {
      display: flex; justify-content: space-between; align-items: center; gap: 0.65rem;
      padding: 0.65rem 0.8rem; border-radius: 10px; background: var(--pd-cream);
    }
    .sub { display: block; font-size: 0.78rem; color: var(--pd-brown-500); }
    .row-actions { display: flex; gap: 0.4rem; }
    @media (max-width: 860px) { .admin-grid { grid-template-columns: 1fr; } }
  `]
})
export class AdminComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly recipeService = inject(RecipeService);
  private readonly confirm = inject(ConfirmDialogService);

  catName = '';
  catIcon = '✨';

  ngOnInit(): void {
    this.auth.loadAllUsers();
  }

  async addCategory(): Promise<void> {
    if (await this.recipeService.addCategory(this.catName, 'Categoría gastronómica.', this.catIcon)) {
      this.catName = '';
    }
  }

  async restoreDemo(): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Restaurar catálogo inicial',
      message: 'Esto restablecerá las recetas y categorías iniciales en la base de datos. ¿Deseas continuar?',
      confirmText: 'Restaurar'
    });
    if (ok) await this.recipeService.restoreDemoContent();
  }

  async deleteUser(id: string, name: string): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Eliminar usuario',
      message: `¿Eliminar la cuenta de ${name}?`,
      confirmText: 'Eliminar',
      danger: true
    });
    if (ok) await this.auth.deleteUser(id);
  }

  async deleteRecipe(id: string, title: string): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Eliminar receta',
      message: `¿Eliminar "${title}" del catálogo?`,
      confirmText: 'Eliminar',
      danger: true
    });
    if (ok) await this.recipeService.deleteRecipe(id);
  }
}
