import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { PantryService } from '../../core/services/pantry.service';
import { ShoppingListService } from '../../core/services/shopping-list.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-pantry',
  standalone: true,
  imports: [FormsModule, RouterLink, EmptyStateComponent],
  template: `
    <div class="pantry-page pd-animate-in">
      <div class="page-head">
        <div>
          <h1>Mi despensa</h1>
          <p>Registra lo que tienes en casa y descubre qué recetas puedes preparar ahora mismo.</p>
        </div>
        <span class="pd-badge pd-badge-lavender">{{ pantry.itemCount() }} ingredientes</span>
      </div>

      <form class="pd-card add-bar" (ngSubmit)="add()">
        <input type="text" class="pd-input" [(ngModel)]="name" name="name" placeholder="Ingrediente (ej. Harina de trigo, Huevos)" required />
        <input type="text" class="pd-input qty" [(ngModel)]="quantity" name="quantity" placeholder="Cantidad" />
        <input type="text" class="pd-input qty" [(ngModel)]="unit" name="unit" placeholder="Unidad (g, ml, u)" />
        <button type="submit" class="pd-btn pd-btn-primary">+ Agregar</button>
      </form>

      <div class="pantry-grid">
        <section class="pd-card box">
          <h2>Ingredientes disponibles</h2>
          @if (pantry.items().length === 0) {
            <app-empty-state
              icon="🧺"
              title="Tu despensa está vacía"
              description="Agrega ingredientes arriba para llevar control y encontrar recetas compatibles."
            />
          } @else {
            <div class="item-list">
              @for (item of pantry.items(); track item.id) {
                <div class="pantry-row">
                  <div class="item-info">
                    <strong>{{ item.name }}</strong>
                    @if (editingId() === item.id) {
                      <div class="edit-inline">
                        <input type="text" class="pd-input" [(ngModel)]="editQty" name="eq" />
                        <input type="text" class="pd-input" [(ngModel)]="editUnit" name="eu" />
                        <button type="button" class="pd-btn pd-btn-primary pd-btn-sm" (click)="saveEdit(item.id)">Guardar</button>
                      </div>
                    } @else {
                      <span>{{ item.quantity }} {{ item.unit }}</span>
                    }
                  </div>
                  <div class="row-actions">
                    <button type="button" class="pd-btn pd-btn-secondary pd-btn-sm" (click)="startEdit(item.id, item.quantity, item.unit)">
                      Editar
                    </button>
                    <button type="button" class="pd-btn pd-btn-danger pd-btn-sm" (click)="remove(item.id, item.name)">
                      ✕
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </section>

        <section class="pd-card box">
          <h2>Recetas sugeridas según tu despensa</h2>
          @if (pantry.recipeMatches().length === 0) {
            <p class="muted">Agrega al menos un ingrediente (como "Harina", "Huevos" o "Leche") para ver coincidencias.</p>
          } @else {
            <div class="match-list">
              @for (m of pantry.recipeMatches(); track m.recipe.id) {
                <div class="match-card">
                  <div class="match-top">
                    <a [routerLink]="['/app/receta', m.recipe.id]" class="match-title">{{ m.recipe.title }}</a>
                    <span class="pd-badge pd-badge-success">{{ m.matchPercent }}% compatible</span>
                  </div>
                  <small>Tienes {{ m.matchedCount }} de {{ m.totalCount }} ingredientes.</small>
                  @if (m.missingIngredients.length > 0) {
                    <div class="missing-row">
                      <span>Faltan: {{ m.missingIngredients.slice(0, 3).join(', ') }}@if (m.missingIngredients.length > 3) { ... }</span>
                      <button type="button" class="pd-btn pd-btn-lavender pd-btn-sm" (click)="shopping.addMultipleMissing(m.missingIngredients)">
                        + Faltantes a compras
                      </button>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.25rem; }
    .page-head h1 { font-size: 2.15rem; margin-bottom: 0.2rem; }
    .page-head p { margin: 0; color: var(--pd-brown-700); }
    .add-bar { padding: 1rem; display: flex; gap: 0.65rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
    .add-bar .pd-input { flex: 1.6; min-width: 180px; }
    .add-bar .qty { flex: 0.65; min-width: 110px; }
    .pantry-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
    .box { padding: 1.4rem; }
    .box h2 { font-size: 1.5rem; margin-bottom: 1rem; }
    .item-list, .match-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .pantry-row {
      display: flex; justify-content: space-between; align-items: center; gap: 0.75rem;
      padding: 0.75rem; border-radius: 12px; background: var(--pd-cream);
    }
    .item-info { display: flex; flex-direction: column; gap: 0.2rem; }
    .item-info span { font-size: 0.84rem; color: var(--pd-brown-700); }
    .edit-inline { display: flex; gap: 0.4rem; margin-top: 0.35rem; }
    .row-actions { display: flex; gap: 0.4rem; }
    .match-card { padding: 0.9rem; border-radius: 12px; background: var(--pd-cream); display: flex; flex-direction: column; gap: 0.4rem; }
    .match-top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }
    .match-title { font-weight: 700; color: var(--pd-brown-900); }
    .missing-row { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; font-size: 0.82rem; color: var(--pd-brown-700); margin-top: 0.25rem; }
    .muted { color: var(--pd-brown-500); font-size: 0.9rem; }
    @media (max-width: 860px) { .pantry-grid { grid-template-columns: 1fr; } }
  `]
})
export class PantryComponent {
  readonly pantry = inject(PantryService);
  readonly shopping = inject(ShoppingListService);
  private readonly confirm = inject(ConfirmDialogService);

  name = '';
  quantity = '1';
  unit = 'unidad';

  readonly editingId = signal<string | null>(null);
  editQty = '';
  editUnit = '';

  add(): void {
    if (!this.name.trim()) return;
    this.pantry.addItem(this.name, this.quantity, this.unit);
    this.name = '';
    this.quantity = '1';
  }

  startEdit(id: string, qty: string, unit: string): void {
    this.editingId.set(id);
    this.editQty = qty;
    this.editUnit = unit;
  }

  saveEdit(id: string): void {
    this.pantry.updateItem(id, this.editQty, this.editUnit);
    this.editingId.set(null);
  }

  async remove(id: string, name: string): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Eliminar de despensa',
      message: `¿Quitar "${name}" de tu despensa?`,
      confirmText: 'Eliminar',
      danger: true
    });
    if (ok) this.pantry.removeItem(id);
  }
}
