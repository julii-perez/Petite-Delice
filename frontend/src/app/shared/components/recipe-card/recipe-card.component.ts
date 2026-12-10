import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recipe } from '../../../core/models/recipe.model';
import { FavoritesService } from '../../../core/services/favorites.service';
import { ImageFallbackDirective } from '../../directives/image-fallback.directive';
import { DurationPipe } from '../../pipes/duration.pipe';

@Component({
  selector: 'app-recipe-card',
  standalone: true,
  imports: [RouterLink, ImageFallbackDirective, DurationPipe],
  template: `
    <article class="recipe-card pd-card pd-card-hover">
      <div class="card-media">
        <a [routerLink]="['/app/receta', recipe.id]">
          <img
            [src]="recipe.imageUrl"
            [alt]="recipe.title"
            appImageFallback="assets/images/recipe-fallback.svg"
            loading="lazy"
          />
        </a>
        <span class="cat-pill">{{ recipe.categoryName }}</span>
        <button
          type="button"
          class="fav-btn"
          [class.active]="favorites.isFavorite(recipe.id)"
          (click)="favorites.toggle(recipe.id); $event.stopPropagation()"
          [attr.aria-label]="favorites.isFavorite(recipe.id) ? 'Quitar de favoritos' : 'Guardar en favoritos'"
          title="Favorito">
          {{ favorites.isFavorite(recipe.id) ? '♥' : '♡' }}
        </button>
      </div>

      <div class="card-body">
        <a [routerLink]="['/app/receta', recipe.id]" class="card-title">{{ recipe.title }}</a>
        <p class="card-desc">{{ recipe.description }}</p>

        <div class="card-meta">
          <span class="meta-chip">⏱ {{ recipe.prepTimeMinutes | duration }}</span>
          <span class="meta-chip">✦ {{ recipe.difficulty }}</span>
          <span class="meta-chip">🍽 {{ recipe.servings }} porc.</span>
        </div>
      </div>
    </article>
  `,
  styles: [`
    .recipe-card {
      overflow: hidden;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .card-media {
      position: relative;
      aspect-ratio: 16 / 11;
      background: var(--pd-beige);
      overflow: hidden;
    }
    .card-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.35s ease;
    }
    .recipe-card:hover .card-media img { transform: scale(1.04); }
    .cat-pill {
      position: absolute;
      left: 0.75rem;
      bottom: 0.75rem;
      background: rgba(255, 253, 251, 0.92);
      color: var(--pd-brown-900);
      padding: 0.24rem 0.68rem;
      border-radius: var(--pd-radius-pill);
      font-size: 0.74rem;
      font-weight: 600;
      box-shadow: var(--pd-shadow-xs);
    }
    .fav-btn {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: none;
      background: rgba(255, 253, 251, 0.92);
      color: var(--pd-brown-700);
      font-size: 1.15rem;
      display: grid;
      place-items: center;
      cursor: pointer;
      box-shadow: var(--pd-shadow-xs);
      transition: var(--pd-transition);
    }
    .fav-btn:hover { transform: scale(1.08); }
    .fav-btn.active {
      background: var(--pd-pastel-pink);
      color: var(--pd-dusty-rose-hover);
    }
    .card-body {
      padding: 1.1rem 1.2rem 1.2rem;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .card-title {
      font-family: var(--pd-font-display);
      font-size: 1.32rem;
      font-weight: 700;
      color: var(--pd-brown-900);
      line-height: 1.22;
      margin-bottom: 0.45rem;
    }
    .card-title:hover { color: var(--pd-dusty-rose-hover); }
    .card-desc {
      font-size: 0.85rem;
      color: var(--pd-brown-700);
      margin: 0 0 1rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      flex: 1;
    }
    .card-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--pd-beige);
    }
    .meta-chip {
      font-size: 0.76rem;
      color: var(--pd-brown-700);
      background: var(--pd-cream);
      padding: 0.2rem 0.55rem;
      border-radius: 8px;
    }
  `]
})
export class RecipeCardComponent {
  @Input({ required: true }) recipe!: Recipe;
  readonly favorites = inject(FavoritesService);
}
