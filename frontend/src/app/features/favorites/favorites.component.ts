import { Component, inject } from '@angular/core';
import { FavoritesService } from '../../core/services/favorites.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [RecipeCardComponent, EmptyStateComponent],
  template: `
    <div class="pd-animate-in">
      <div class="page-head">
        <div>
          <h1>Mis recetas favoritas</h1>
          <p>Tu colección personal de preparaciones guardadas.</p>
        </div>
        <span class="pd-badge pd-badge-pink">♥ {{ favorites.favoriteCount() }} guardadas</span>
      </div>

      @if (favorites.favoriteRecipes().length === 0) {
        <app-empty-state
          icon="♡"
          title="Todavía no tienes favoritos"
          description="Explora el recetario y toca el corazón en cualquier receta para guardarla aquí."
          actionLabel="Explorar recetario"
          actionRoute="/app/recetario"
        />
      } @else {
        <div class="recipe-grid">
          @for (recipe of favorites.favoriteRecipes(); track recipe.id) {
            <app-recipe-card [recipe]="recipe" />
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; }
    .page-head h1 { font-size: 2.15rem; margin-bottom: 0.2rem; }
    .page-head p { margin: 0; color: var(--pd-brown-700); }
    .recipe-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.25rem; }
  `]
})
export class FavoritesComponent {
  readonly favorites = inject(FavoritesService);
}
