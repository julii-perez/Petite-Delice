import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RecipeService } from '../../../core/services/recipe.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { RecipeCardComponent } from '../../../shared/components/recipe-card/recipe-card.component';

@Component({
  selector: 'app-recipe-list',
  standalone: true,
  imports: [FormsModule, RecipeCardComponent, EmptyStateComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-wrap pd-animate-in">
      <div class="page-header">
        <div>
          <h1>Recetario Petite Délice</h1>
          <p>Explora preparaciones dulces y saladas con filtros instantáneos.</p>
        </div>
        <span class="pd-badge pd-badge-lavender">
          {{ recipeService.filteredRecipes().length }} recetas encontradas
        </span>
      </div>

      <section class="filters-bar pd-card">
        <div class="filter-item grow">
          <label class="pd-label">Buscar por nombre o ingrediente</label>
          <input
            type="search"
            class="pd-input"
            [ngModel]="recipeService.filter().search"
            (ngModelChange)="recipeService.setFilter({ search: $event })"
            placeholder="Ej. frutos rojos, chocolate, salmón..."
          />
        </div>

        <div class="filter-item">
          <label class="pd-label">Categoría</label>
          <select
            class="pd-select"
            [ngModel]="recipeService.filter().categoryId"
            (ngModelChange)="recipeService.setFilter({ categoryId: $event })">
            <option value="">Todas las categorías</option>
            @for (cat of recipeService.categories(); track cat.id) {
              <option [value]="cat.id">{{ cat.icon }} {{ cat.name }}</option>
            }
          </select>
        </div>

        <div class="filter-item">
          <label class="pd-label">Dificultad</label>
          <select
            class="pd-select"
            [ngModel]="recipeService.filter().difficulty"
            (ngModelChange)="recipeService.setFilter({ difficulty: $event })">
            <option value="">Cualquiera</option>
            <option value="Fácil">Fácil</option>
            <option value="Media">Media</option>
            <option value="Difícil">Difícil</option>
          </select>
        </div>

        <div class="filter-item">
          <label class="pd-label">Tiempo máximo</label>
          <select
            class="pd-select"
            [ngModel]="recipeService.filter().maxTime"
            (ngModelChange)="recipeService.setFilter({ maxTime: $event ? +$event : null })">
            <option [ngValue]="null">Sin límite</option>
            <option [ngValue]="20">Hasta 20 min</option>
            <option [ngValue]="45">Hasta 45 min</option>
            <option [ngValue]="60">Hasta 60 min</option>
            <option [ngValue]="120">Hasta 2 horas</option>
          </select>
        </div>

        <button type="button" class="pd-btn pd-btn-secondary pd-btn-sm reset-btn" (click)="recipeService.resetFilters()">
          Limpiar
        </button>
      </section>

      @if (recipeService.loading()) {
        <app-loading-spinner />
      } @else if (recipeService.filteredRecipes().length === 0) {
        <app-empty-state
          icon="🔍"
          title="No encontramos recetas con esos filtros"
          description="Prueba cambiando la categoría, el tiempo máximo o crea tu propia receta."
          actionLabel="Crear una receta"
          actionRoute="/app/crear-receta"
        />
      } @else {
        <div class="recipe-grid">
          @for (recipe of recipeService.filteredRecipes(); track recipe.id) {
            <app-recipe-card [recipe]="recipe" />
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.25rem;
    }
    .page-header h1 { font-size: 2.15rem; margin-bottom: 0.2rem; }
    .page-header p { margin: 0; color: var(--pd-brown-700); }
    .filters-bar {
      padding: 1.15rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.85rem;
      align-items: flex-end;
      margin-bottom: 1.5rem;
    }
    .filter-item { min-width: 165px; flex: 1; }
    .filter-item.grow { flex: 1.8; min-width: 220px; }
    .reset-btn { height: 42px; }
    .recipe-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1.25rem;
    }
  `]
})
export class RecipeListComponent {
  readonly recipeService = inject(RecipeService);
}
