import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { RecipeDifficulty } from '../../core/models/recipe.model';
import { RecipeService } from '../../core/services/recipe.service';
import { ToastService } from '../../core/services/toast.service';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';

@Component({
  selector: 'app-recipe-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, ImageFallbackDirective],
  template: `
    <div class="form-page pd-animate-in">
      <div class="page-head">
        <div>
          <h1>{{ isEdit() ? 'Editar receta' : 'Crear nueva receta' }}</h1>
          <p>Comparte tus propias creaciones culinarias con la comunidad de Petite Délice.</p>
        </div>
        <a routerLink="/app/recetario" class="pd-btn pd-btn-secondary pd-btn-sm">Cancelar</a>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="pd-card form-card">
        <div class="grid-2">
          <div class="pd-field">
            <label class="pd-label">Nombre de la receta *</label>
            <input type="text" class="pd-input" formControlName="title" placeholder="Ej. Tarta de Limón y Merengue" />
            @if (form.controls.title.invalid && form.controls.title.touched) {
              <span class="pd-error-msg">Ingresa un nombre de al menos 3 caracteres.</span>
            }
          </div>

          <div class="pd-field">
            <label class="pd-label">Categoría *</label>
            <select class="pd-select" formControlName="categoryId">
              @for (cat of recipeService.categories(); track cat.id) {
                <option [value]="cat.id">{{ cat.icon }} {{ cat.name }}</option>
              }
            </select>
          </div>
        </div>

        <div class="pd-field">
          <label class="pd-label">Descripción breve *</label>
          <textarea rows="2" class="pd-textarea" formControlName="description" placeholder="Describe los sabores, texturas o momento ideal..."></textarea>
          @if (form.controls.description.invalid && form.controls.description.touched) {
            <span class="pd-error-msg">La descripción es obligatoria.</span>
          }
        </div>

        <div class="grid-3">
          <div class="pd-field">
            <label class="pd-label">Tiempo (minutos) *</label>
            <input type="number" min="1" class="pd-input" formControlName="prepTimeMinutes" />
          </div>
          <div class="pd-field">
            <label class="pd-label">Dificultad *</label>
            <select class="pd-select" formControlName="difficulty">
              <option value="Fácil">Fácil</option>
              <option value="Media">Media</option>
              <option value="Difícil">Difícil</option>
            </select>
          </div>
          <div class="pd-field">
            <label class="pd-label">Porciones *</label>
            <input type="number" min="1" class="pd-input" formControlName="servings" />
          </div>
        </div>

        <div class="photo-section">
          <div class="photo-preview">
            <img [src]="previewUrl()" alt="Vista previa" appImageFallback="assets/images/recipe-fallback.svg" />
          </div>
          <div class="photo-controls">
            <label class="pd-label">Fotografía de la receta</label>
            <input type="file" accept="image/*" (change)="onFileSelected($event)" />
            <small>O selecciona una fotografía de galería:</small>
            <div class="preset-row">
              @for (preset of presets; track preset.url) {
                <button type="button" class="pd-btn pd-btn-secondary pd-btn-sm" (click)="previewUrl.set(preset.url)">
                  {{ preset.label }}
                </button>
              }
            </div>
          </div>
        </div>

        <div class="dynamic-section">
          <div class="dyn-head">
            <h3>Ingredientes</h3>
            <button type="button" class="pd-btn pd-btn-lavender pd-btn-sm" (click)="addIngredient()">+ Añadir ingrediente</button>
          </div>
          <div formArrayName="ingredients" class="dyn-list">
            @for (ing of ingredientsArray.controls; track $index) {
              <div [formGroupName]="$index" class="ing-row">
                <input type="text" class="pd-input" formControlName="name" placeholder="Ingrediente (ej. Harina)" />
                <input type="text" class="pd-input" formControlName="amount" placeholder="Cant. (ej. 250)" />
                <input type="text" class="pd-input" formControlName="unit" placeholder="Unidad (g, ml, cdas)" />
                <button type="button" class="pd-btn pd-btn-danger pd-btn-sm" (click)="removeIngredient($index)" [disabled]="ingredientsArray.length === 1">✕</button>
              </div>
            }
          </div>
        </div>

        <div class="dynamic-section">
          <div class="dyn-head">
            <h3>Preparación paso a paso</h3>
            <button type="button" class="pd-btn pd-btn-lavender pd-btn-sm" (click)="addStep()">+ Añadir paso</button>
          </div>
          <div formArrayName="steps" class="dyn-list">
            @for (step of stepsArray.controls; track $index) {
              <div class="step-row">
                <span class="step-badge">{{ $index + 1 }}</span>
                <textarea rows="2" class="pd-textarea" [formControlName]="$index" placeholder="Explica este paso de forma clara..."></textarea>
                <button type="button" class="pd-btn pd-btn-danger pd-btn-sm" (click)="removeStep($index)" [disabled]="stepsArray.length === 1">✕</button>
              </div>
            }
          </div>
        </div>

        <div class="submit-row">
          <button type="submit" class="pd-btn pd-btn-primary" [disabled]="saving()">
            {{ saving() ? 'Guardando...' : (isEdit() ? 'Guardar cambios' : 'Publicar receta') }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .form-page { max-width: 880px; margin: 0 auto; }
    .page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem; }
    .page-head h1 { font-size: 2.1rem; margin-bottom: 0.2rem; }
    .page-head p { margin: 0; color: var(--pd-brown-700); }
    .form-card { padding: 1.65rem; }
    .grid-2 { display: grid; grid-template-columns: 1.2fr 1fr; gap: 1rem; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
    .photo-section {
      display: grid; grid-template-columns: 200px 1fr; gap: 1.2rem;
      padding: 1rem; border-radius: 14px; background: var(--pd-cream); margin-bottom: 1.4rem;
    }
    .photo-preview img { width: 100%; height: 140px; object-fit: cover; border-radius: 12px; }
    .photo-controls { display: flex; flex-direction: column; gap: 0.5rem; }
    .preset-row { display: flex; flex-wrap: wrap; gap: 0.45rem; }
    .dynamic-section { margin-bottom: 1.5rem; }
    .dyn-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
    .dyn-head h3 { font-size: 1.35rem; margin: 0; }
    .dyn-list { display: flex; flex-direction: column; gap: 0.65rem; }
    .ing-row { display: grid; grid-template-columns: 1.6fr 0.8fr 0.8fr auto; gap: 0.55rem; align-items: center; }
    .step-row { display: grid; grid-template-columns: 32px 1fr auto; gap: 0.65rem; align-items: center; }
    .step-badge {
      width: 28px; height: 28px; border-radius: 50%; background: var(--pd-pastel-pink);
      display: grid; place-items: center; font-weight: 700; font-size: 0.82rem;
    }
    .submit-row { display: flex; justify-content: flex-end; }
    @media (max-width: 720px) {
      .grid-2, .grid-3, .photo-section, .ing-row { grid-template-columns: 1fr; }
    }
  `]
})
export class RecipeFormComponent implements OnInit {
  readonly id = input<string>();
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly recipeService = inject(RecipeService);

  readonly isEdit = signal(false);
  readonly saving = signal(false);
  readonly previewUrl = signal('https://upload.wikimedia.org/wikipedia/commons/0/0d/Tiramisu_dessert.jpg');

  readonly presets = [
    { label: 'Postre', url: 'https://upload.wikimedia.org/wikipedia/commons/0/0d/Tiramisu_dessert.jpg' },
    { label: 'Pastel', url: 'https://upload.wikimedia.org/wikipedia/commons/1/15/Chocolate_Cheesecake.jpg' },
    { label: 'Galletas', url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Chocolate_chip_cookies.jpg/960px-Chocolate_chip_cookies.jpg' },
    { label: 'Salado', url: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Risotto_with_salmon_aboard_%C3%96BB_Railjet.jpg' },
    { label: 'Bebida', url: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/Matcha-Kari.jpg' }
  ];

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    categoryId: ['cat-reposteria', [Validators.required]],
    description: ['', [Validators.required, Validators.minLength(8)]],
    prepTimeMinutes: [30, [Validators.required, Validators.min(1)]],
    difficulty: ['Fácil' as RecipeDifficulty, [Validators.required]],
    servings: [4, [Validators.required, Validators.min(1)]],
    ingredients: this.fb.array([this.createIngredientGroup()]),
    steps: this.fb.array([this.fb.nonNullable.control('', Validators.required)])
  });

  get ingredientsArray(): FormArray { return this.form.controls.ingredients; }
  get stepsArray(): FormArray { return this.form.controls.steps; }

  private createIngredientGroup(name = '', amount = '', unit = '') {
    return this.fb.nonNullable.group({
      name: [name, Validators.required],
      amount: [amount, Validators.required],
      unit: [unit, Validators.required]
    });
  }

  ngOnInit(): void {
    const editId = this.id();
    if (editId) {
      const existing = this.recipeService.getById(editId);
      if (existing) {
        this.isEdit.set(true);
        this.previewUrl.set(existing.imageUrl);
        this.form.patchValue({
          title: existing.title,
          categoryId: existing.categoryId,
          description: existing.description,
          prepTimeMinutes: existing.prepTimeMinutes,
          difficulty: existing.difficulty,
          servings: existing.servings
        });
        this.ingredientsArray.clear();
        for (const ing of existing.ingredients) {
          this.ingredientsArray.push(this.createIngredientGroup(ing.name, ing.amount, ing.unit));
        }
        this.stepsArray.clear();
        for (const step of existing.steps) {
          this.stepsArray.push(this.fb.nonNullable.control(step, Validators.required));
        }
      }
    }
  }

  addIngredient(): void { this.ingredientsArray.push(this.createIngredientGroup()); }
  removeIngredient(idx: number): void { if (this.ingredientsArray.length > 1) this.ingredientsArray.removeAt(idx); }
  addStep(): void { this.stepsArray.push(this.fb.nonNullable.control('', Validators.required)); }
  removeStep(idx: number): void { if (this.stepsArray.length > 1) this.stepsArray.removeAt(idx); }

  async onFileSelected(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      this.toast.warning('La imagen supera 4 MB. Elige una más ligera.');
      return;
    }
    try {
      const url = await this.recipeService.uploadImage(file);
      this.previewUrl.set(url);
      this.toast.success('Fotografía subida correctamente.');
    } catch {
      this.toast.error('No se pudo subir la fotografía.');
    }
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.warning('Revisa los campos obligatorios antes de guardar.');
      return;
    }
    this.saving.set(true);
    try {
      const val = this.form.getRawValue();
      const category = this.recipeService.categories().find(c => c.id === val.categoryId);
      const payload = {
        title: val.title.trim(),
        description: val.description.trim(),
        categoryId: val.categoryId,
        categoryName: category?.name ?? 'Repostería',
        difficulty: val.difficulty,
        prepTimeMinutes: Number(val.prepTimeMinutes),
        servings: Number(val.servings),
        imageUrl: this.previewUrl(),
        ingredients: val.ingredients,
        steps: val.steps.map(s => s.trim()).filter(Boolean)
      };

      const editId = this.id();
      if (this.isEdit() && editId) {
        const ok = await this.recipeService.updateRecipe(editId, payload);
        if (ok) await this.router.navigate(['/app/receta', editId]);
      } else {
        const created = await this.recipeService.createRecipe(payload);
        if (created) await this.router.navigate(['/app/receta', created.id]);
      }
    } finally {
      this.saving.set(false);
    }
  }
}
