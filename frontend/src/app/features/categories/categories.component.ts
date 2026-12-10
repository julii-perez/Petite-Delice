import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { RecipeService } from '../../core/services/recipe.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  template: `
    <div class="pd-animate-in">
      <div class="page-head">
        <h1>Categorías gastronómicas</h1>
        <p>Elige una especialidad para explorar todas sus recetas.</p>
      </div>

      <div class="cat-grid">
        @for (cat of recipeService.categories(); track cat.id) {
          <button type="button" class="cat-card pd-card pd-card-hover" (click)="selectCategory(cat.id)">
            <div class="cat-icon" [style.background]="cat.accentColor">{{ cat.icon }}</div>
            <div class="cat-info">
              <h3>{{ cat.name }}</h3>
              <p>{{ cat.description }}</p>
              <span class="pd-badge pd-badge-beige">
                {{ recipeService.categoryCounts()[cat.id] || 0 }} recetas
              </span>
            </div>
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-head { margin-bottom: 1.5rem; }
    .page-head h1 { font-size: 2.15rem; margin-bottom: 0.25rem; }
    .page-head p { color: var(--pd-brown-700); margin: 0; }
    .cat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 1.15rem;
    }
    .cat-card {
      text-align: left;
      padding: 1.25rem;
      display: flex;
      gap: 1rem;
      align-items: flex-start;
      cursor: pointer;
    }
    .cat-icon {
      width: 52px; height: 52px; border-radius: 14px;
      display: grid; place-items: center; font-size: 1.65rem; flex-shrink: 0;
    }
    .cat-info h3 { font-size: 1.35rem; margin-bottom: 0.3rem; }
    .cat-info p { font-size: 0.85rem; color: var(--pd-brown-700); margin: 0 0 0.7rem; }
  `]
})
export class CategoriesComponent {
  readonly recipeService = inject(RecipeService);
  private readonly router = inject(Router);

  selectCategory(categoryId: string): void {
    this.recipeService.setFilter({ categoryId });
    this.router.navigate(['/app/recetario']);
  }
}
