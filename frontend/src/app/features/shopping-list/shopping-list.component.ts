import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ShoppingListService } from '../../core/services/shopping-list.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-shopping-list',
  standalone: true,
  imports: [FormsModule, EmptyStateComponent],
  template: `
    <div class="shop-page pd-animate-in">
      <div class="page-head">
        <div>
          <h1>Lista de compras</h1>
          <p>Organiza tus ingredientes por sección y marca lo que ya compraste.</p>
        </div>
        <div class="badges">
          <span class="pd-badge pd-badge-pink">{{ shopping.pendingCount() }} pendientes</span>
          @if (shopping.completedCount() > 0) {
            <button type="button" class="pd-btn pd-btn-secondary pd-btn-sm" (click)="shopping.clearPurchased()">
              Limpiar comprados ({{ shopping.completedCount() }})
            </button>
          }
        </div>
      </div>

      <form class="pd-card add-bar" (ngSubmit)="add()">
        <input type="text" class="pd-input" [(ngModel)]="name" name="name" placeholder="Producto (ej. Mantequilla sin sal)" required />
        <input type="text" class="pd-input sm" [(ngModel)]="quantity" name="quantity" placeholder="Cantidad" />
        <input type="text" class="pd-input sm" [(ngModel)]="unit" name="unit" placeholder="Unidad" />
        <select class="pd-select sm" [(ngModel)]="category" name="category">
          <option value="Lácteos y huevos">Lácteos y huevos</option>
          <option value="Frutas y verduras">Frutas y verduras</option>
          <option value="Harinas y repostería">Harinas y repostería</option>
          <option value="Carnes y pescados">Carnes y pescados</option>
          <option value="Despensa">Despensa</option>
        </select>
        <button type="submit" class="pd-btn pd-btn-primary">+ Añadir</button>
      </form>

      @if (shopping.items().length === 0) {
        <app-empty-state
          icon="🛒"
          title="Tu lista de compras está vacía"
          description="Agrega productos manualmente o envíalos desde cualquier receta o desde Mi Despensa."
        />
      } @else {
        <div class="groups-grid">
          @for (group of shopping.groupedItems(); track group.category) {
            <section class="pd-card group-card">
              <h3>{{ group.category }}</h3>
              <div class="shop-list">
                @for (item of group.items; track item.id) {
                  <div class="shop-row" [class.done]="item.purchased">
                    <label class="check-label">
                      <input type="checkbox" [checked]="item.purchased" (change)="shopping.togglePurchased(item.id)" />
                      <span>{{ item.name }}</span>
                    </label>
                    <div class="right-ctrl">
                      <span class="qty-pill">{{ item.quantity }} {{ item.unit }}</span>
                      <button type="button" class="del-btn" (click)="shopping.removeItem(item.id)" aria-label="Eliminar">✕</button>
                    </div>
                  </div>
                }
              </div>
            </section>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.25rem; }
    .page-head h1 { font-size: 2.15rem; margin-bottom: 0.2rem; }
    .page-head p { margin: 0; color: var(--pd-brown-700); }
    .badges { display: flex; align-items: center; gap: 0.6rem; }
    .add-bar { padding: 1rem; display: flex; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
    .add-bar .pd-input { flex: 1.5; min-width: 170px; }
    .add-bar .sm { flex: 0.7; min-width: 110px; }
    .groups-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.15rem; }
    .group-card { padding: 1.25rem; }
    .group-card h3 { font-size: 1.35rem; margin-bottom: 0.85rem; border-bottom: 1px solid var(--pd-beige); padding-bottom: 0.45rem; }
    .shop-list { display: flex; flex-direction: column; gap: 0.55rem; }
    .shop-row {
      display: flex; justify-content: space-between; align-items: center; gap: 0.5rem;
      padding: 0.55rem 0.7rem; border-radius: 10px; background: var(--pd-cream);
    }
    .shop-row.done { opacity: 0.6; text-decoration: line-through; }
    .check-label { display: flex; align-items: center; gap: 0.55rem; cursor: pointer; font-weight: 500; }
    .right-ctrl { display: flex; align-items: center; gap: 0.45rem; }
    .qty-pill { font-size: 0.78rem; color: var(--pd-brown-700); background: var(--pd-warm-white); padding: 0.18rem 0.5rem; border-radius: 8px; }
    .del-btn { background: none; border: none; color: var(--pd-error-text); cursor: pointer; font-weight: 700; }
  `]
})
export class ShoppingListComponent {
  readonly shopping = inject(ShoppingListService);

  name = '';
  quantity = '1';
  unit = 'unidad';
  category = 'Despensa';

  add(): void {
    if (!this.name.trim()) return;
    this.shopping.addItem(this.name, this.quantity, this.unit, this.category);
    this.name = '';
    this.quantity = '1';
  }
}
