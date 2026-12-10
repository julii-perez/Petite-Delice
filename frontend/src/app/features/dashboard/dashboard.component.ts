import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { PantryService } from '../../core/services/pantry.service';
import { RecipeService } from '../../core/services/recipe.service';
import { ShoppingListService } from '../../core/services/shopping-list.service';
import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, RouterLink, RecipeCardComponent],
  template: `
    <div class="dash pd-animate-in">
      <section class="hero-banner pd-card">
        <div class="hero-copy">
          <span class="pd-badge pd-badge-pink">Atelier Petite Délice</span>
          <h1>{{ greeting() }}, {{ firstName() }} ✨</h1>
          <p>¿Qué vamos a preparar hoy? Explora recetas dulces y saladas o busca según tu despensa.</p>

          <form class="hero-search" (ngSubmit)="goSearch()">
            <input
              type="search"
              class="pd-input"
              [(ngModel)]="searchTerm"
              name="searchTerm"
              placeholder="Buscar tartaletas, risotto, galletas, ingredientes..."
            />
            <button type="submit" class="pd-btn pd-btn-primary">Buscar</button>
          </form>
        </div>

        <div class="quick-stats">
          <a routerLink="/app/favoritos" class="stat-pill">
            <strong>{{ favorites.favoriteCount() }}</strong>
            <span>Favoritos</span>
          </a>
          <a routerLink="/app/despensa" class="stat-pill">
            <strong>{{ pantry.itemCount() }}</strong>
            <span>En despensa</span>
          </a>
          <a routerLink="/app/lista-compras" class="stat-pill">
            <strong>{{ shopping.pendingCount() }}</strong>
            <span>Por comprar</span>
          </a>
          <a routerLink="/app/crear-receta" class="stat-pill highlight">
            <strong>+</strong>
            <span>Crear receta</span>
          </a>
        </div>
      </section>

      <section class="section-block">
        <div class="section-head">
          <h2>Categorías gastronómicas</h2>
          <a routerLink="/app/categorias">Ver todas →</a>
        </div>
        <div class="cat-strip">
          @for (cat of recipeService.categories(); track cat.id) {
            <button type="button" class="cat-chip pd-card" (click)="openCategory(cat.id)">
              <span class="cat-ico">{{ cat.icon }}</span>
              <span>{{ cat.name }}</span>
            </button>
          }
        </div>
      </section>

      <section class="section-block">
        <div class="section-head">
          <h2>Recetas destacadas</h2>
          <a routerLink="/app/recetario">Explorar recetario →</a>
        </div>
        <div class="recipe-grid">
          @for (recipe of recipeService.featuredRecipes(); track recipe.id) {
            <app-recipe-card [recipe]="recipe" />
          }
        </div>
      </section>

      <section class="section-block">
        <div class="section-head">
          <h2>Recetas populares</h2>
          <a routerLink="/app/recetario">Ver más →</a>
        </div>
        <div class="recipe-grid">
          @for (recipe of recipeService.popularRecipes(); track recipe.id) {
            <app-recipe-card [recipe]="recipe" />
          }
        </div>
      </section>

      <section class="section-block">
        <div class="section-head">
          <h2>Recetas recientes</h2>
          <a routerLink="/app/crear-receta">+ Añadir propia</a>
        </div>
        <div class="recipe-grid">
          @for (recipe of recipeService.recentRecipes(); track recipe.id) {
            <app-recipe-card [recipe]="recipe" />
          }
        </div>
      </section>
    </div>
  `,
  styles: [`
    .dash { display: flex; flex-direction: column; gap: 2rem; }
    .hero-banner {
      padding: 2rem;
      background: linear-gradient(135deg, var(--pd-warm-white) 0%, var(--pd-pastel-pink-soft) 55%, var(--pd-lavender) 100%);
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 1.5rem;
      align-items: center;
    }
    .hero-copy h1 { font-size: 2.3rem; margin: 0.6rem 0 0.4rem; }
    .hero-copy p { color: var(--pd-brown-700); margin: 0 0 1.2rem; }
    .hero-search { display: flex; gap: 0.6rem; }
    .quick-stats {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem;
    }
    .stat-pill {
      background: rgba(255, 253, 251, 0.9);
      border: 1px solid rgba(216, 199, 192, 0.5);
      border-radius: 14px;
      padding: 0.9rem 1rem;
      display: flex;
      flex-direction: column;
      color: var(--pd-brown-900);
    }
    .stat-pill strong { font-size: 1.45rem; font-family: var(--pd-font-display); }
    .stat-pill span { font-size: 0.8rem; color: var(--pd-brown-700); }
    .stat-pill.highlight { background: var(--pd-pastel-pink); }

    .section-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      margin-bottom: 1rem;
    }
    .section-head h2 { font-size: 1.65rem; margin: 0; }
    .section-head a { font-size: 0.88rem; font-weight: 600; }

    .cat-strip {
      display: flex;
      gap: 0.7rem;
      overflow-x: auto;
      padding-bottom: 0.4rem;
    }
    .cat-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.55rem 0.95rem;
      white-space: nowrap;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.86rem;
      color: var(--pd-brown-900);
    }
    .cat-chip:hover { background: var(--pd-pastel-pink-soft); }

    .recipe-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(255px, 1fr));
      gap: 1.25rem;
    }

    @media (max-width: 860px) {
      .hero-banner { grid-template-columns: 1fr; padding: 1.4rem; }
      .hero-copy h1 { font-size: 1.85rem; }
    }
  `]
})
export class DashboardComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly recipeService = inject(RecipeService);
  readonly favorites = inject(FavoritesService);
  readonly pantry = inject(PantryService);
  readonly shopping = inject(ShoppingListService);

  searchTerm = '';

  readonly firstName = computed(() => {
    const full = this.auth.currentUser()?.fullName ?? 'Chef';
    return full.split(' ')[0];
  });

  readonly greeting = signal(this.computeGreeting());

  private computeGreeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }

  goSearch(): void {
    this.recipeService.setFilter({ search: this.searchTerm });
    this.router.navigate(['/app/recetario']);
  }

  openCategory(categoryId: string): void {
    this.recipeService.setFilter({ categoryId });
    this.router.navigate(['/app/recetario']);
  }
}
