import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="empty-box pd-card">
      <div class="empty-icon">{{ icon }}</div>
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
      @if (actionLabel && actionRoute) {
        <a [routerLink]="actionRoute" class="pd-btn pd-btn-primary">{{ actionLabel }}</a>
      }
    </div>
  `,
  styles: [`
    .empty-box {
      text-align: center;
      padding: 3rem 1.5rem;
      background: var(--pd-warm-white);
      border-style: dashed;
    }
    .empty-icon { font-size: 2.6rem; margin-bottom: 0.65rem; }
    h3 { font-size: 1.45rem; margin-bottom: 0.4rem; }
    p { color: var(--pd-brown-700); max-width: 420px; margin: 0 auto 1.25rem; font-size: 0.92rem; }
  `]
})
export class EmptyStateComponent {
  @Input() icon = '🧁';
  @Input() title = 'Sin elementos aún';
  @Input() description = 'No encontramos contenido para mostrar en esta sección.';
  @Input() actionLabel = '';
  @Input() actionRoute = '';
}
