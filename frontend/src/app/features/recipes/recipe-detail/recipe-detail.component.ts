import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { RecipeService } from '../../../core/services/recipe.service';
import { ShoppingListService } from '../../../core/services/shopping-list.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ImageFallbackDirective } from '../../../shared/directives/image-fallback.directive';
import { DurationPipe } from '../../../shared/pipes/duration.pipe';

@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [RouterLink, ImageFallbackDirective, DurationPipe, EmptyStateComponent],
  template: `
    @if (recipe(); as r) {
      <div class="detail-wrap pd-animate-in">
        <div class="top-nav">
          <a routerLink="/app/recetario" class="pd-btn pd-btn-ghost pd-btn-sm">← Volver al recetario</a>
          <div class="top-actions">
            <button type="button" class="pd-btn pd-btn-secondary pd-btn-sm" (click)="favorites.toggle(r.id)">
              {{ favorites.isFavorite(r.id) ? '♥ En favoritos' : '♡ Guardar favorito' }}
            </button>
            @if (canModify(r.authorId)) {
              <a [routerLink]="['/app/editar-receta', r.id]" class="pd-btn pd-btn-lavender pd-btn-sm">Editar</a>
              <button type="button" class="pd-btn pd-btn-danger pd-btn-sm" (click)="deleteRecipe(r.id, r.title)">
                Eliminar
              </button>
            }
          </div>
        </div>

        <article class="detail-hero pd-card">
          <div class="hero-img">
            <img [src]="r.imageUrl" [alt]="r.title" appImageFallback="assets/images/recipe-fallback.svg" />
          </div>
          <div class="hero-info">
            <span class="pd-badge pd-badge-pink">{{ r.categoryName }}</span>
            <h1>{{ r.title }}</h1>
            <p class="desc">{{ r.description }}</p>

            <div class="metrics">
              <div class="metric-box">
                <small>Tiempo</small>
                <strong>⏱ {{ r.prepTimeMinutes | duration }}</strong>
              </div>
              <div class="metric-box">
                <small>Dificultad</small>
                <strong>✦ {{ r.difficulty }}</strong>
              </div>
              <div class="metric-box">
                <small>Porciones</small>
                <div class="servings-ctrl">
                  <button type="button" (click)="adjustServings(-1)">−</button>
                  <strong>{{ currentServings() }}</strong>
                  <button type="button" (click)="adjustServings(1)">+</button>
                </div>
              </div>
            </div>

            <p class="author-line">Autor: <strong>{{ r.authorName }}</strong></p>
          </div>
        </article>

        <div class="detail-columns">
          <section class="pd-card col-box">
            <div class="col-head">
              <h2>Ingredientes</h2>
              <button type="button" class="pd-btn pd-btn-secondary pd-btn-sm" (click)="addAllToShopping(r.ingredients)">
                + A lista de compras
              </button>
            </div>
            <ul class="ing-list">
              @for (ing of scaledIngredients(); track ing.name) {
                <li>
                  <span class="ing-name">{{ ing.name }}</span>
                  <span class="ing-qty">{{ ing.amount }} {{ ing.unit }}</span>
                </li>
              }
            </ul>
          </section>

          <section class="pd-card col-box">
            <h2>Preparación paso a paso</h2>
            <ol class="step-list">
              @for (step of r.steps; track $index) {
                <li>
                  <span class="step-num">{{ $index + 1 }}</span>
                  <p>{{ step }}</p>
                </li>
              }
            </ol>
          </section>
        </div>
      </div>
    } @else {
      <app-empty-state
        icon="🍰"
        title="Receta no encontrada"
        description="Es posible que esta receta haya sido eliminada de tu almacenamiento local."
        actionLabel="Volver al recetario"
        actionRoute="/app/recetario"
      />
    }
  `,
  styles: [`
    .top-nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-bottom: 1.25rem;
    }
    .top-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .detail-hero {
      display: grid;
      grid-template-columns: 1fr 1.15fr;
      overflow: hidden;
      margin-bottom: 1.5rem;
    }
    .hero-img { background: var(--pd-beige); min-height: 290px; }
    .hero-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .hero-info { padding: 1.8rem; display: flex; flex-direction: column; justify-content: center; }
    .hero-info h1 { font-size: 2.15rem; margin: 0.65rem 0 0.5rem; line-height: 1.15; }
    .desc { color: var(--pd-brown-700); margin: 0 0 1.25rem; }
    .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; margin-bottom: 1rem; }
    .metric-box {
      background: var(--pd-cream);
      border-radius: 12px;
      padding: 0.7rem;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }
    .metric-box small { font-size: 0.74rem; color: var(--pd-brown-500); }
    .servings-ctrl { display: flex; align-items: center; gap: 0.55rem; }
    .servings-ctrl button {
      width: 24px; height: 24px; border-radius: 50%; border: 1px solid var(--pd-brown-300);
      background: var(--pd-warm-white); cursor: pointer; font-weight: 700;
    }
    .author-line { font-size: 0.85rem; color: var(--pd-brown-500); margin: 0; }

    .detail-columns { display: grid; grid-template-columns: 0.9fr 1.3fr; gap: 1.25rem; }
    .col-box { padding: 1.5rem; }
    .col-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 1rem; flex-wrap: wrap; }
    .col-box h2 { font-size: 1.55rem; margin: 0 0 1rem; }
    .col-head h2 { margin: 0; }
    .ing-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.65rem; }
    .ing-list li {
      display: flex; justify-content: space-between; padding-bottom: 0.55rem;
      border-bottom: 1px dashed var(--pd-beige-dark); font-size: 0.92rem;
    }
    .ing-qty { font-weight: 600; color: var(--pd-dusty-rose-hover); }
    .step-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 1rem; }
    .step-list li { display: flex; gap: 0.85rem; align-items: flex-start; }
    .step-num {
      flex-shrink: 0; width: 28px; height: 28px; border-radius: 50%;
      background: var(--pd-pastel-pink); color: var(--pd-brown-900);
      font-weight: 700; font-size: 0.82rem; display: grid; place-items: center;
    }
    .step-list p { margin: 0.15rem 0 0; color: var(--pd-brown-900); }

    @media (max-width: 860px) {
      .detail-hero, .detail-columns { grid-template-columns: 1fr; }
      .metrics { grid-template-columns: 1fr; }
    }
  `]
})
export class RecipeDetailComponent {
  readonly id = input.required<string>();
  private readonly recipeService = inject(RecipeService);
  private readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmDialogService);
  private readonly router = inject(Router);
  readonly favorites = inject(FavoritesService);
  readonly shopping = inject(ShoppingListService);

  private readonly customServings = signal<number | null>(null);

  readonly recipe = computed(() => this.recipeService.getById(this.id()));

  readonly currentServings = computed(() => this.customServings() ?? this.recipe()?.servings ?? 1);

  readonly scaledIngredients = computed(() => {
    const r = this.recipe();
    if (!r) return [];
    const ratio = this.currentServings() / (r.servings || 1);
    return r.ingredients.map(ing => {
      const numeric = parseFloat(ing.amount);
      if (isNaN(numeric)) return ing;
      const scaled = Math.round(numeric * ratio * 10) / 10;
      return { ...ing, amount: String(scaled) };
    });
  });

  adjustServings(delta: number): void {
    const next = Math.max(1, this.currentServings() + delta);
    this.customServings.set(next);
  }

  canModify(authorId: string): boolean {
    const user = this.auth.currentUser();
    if (!user) return false;
    return user.role === 'admin' || user.id === authorId;
  }

  addAllToShopping(ingredients: { name: string }[]): void {
    this.shopping.addMultipleMissing(ingredients.map(i => i.name));
  }

  async deleteRecipe(id: string, title: string): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Eliminar receta',
      message: `¿Seguro que deseas eliminar "${title}"? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      danger: true
    });
    if (ok) {
      await this.recipeService.deleteRecipe(id);
      await this.router.navigate(['/app/recetario']);
    }
  }
}
