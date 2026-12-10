import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    <div class="spinner-wrap">
      <div class="spinner"></div>
      <span>{{ label }}</span>
    </div>
  `,
  styles: [`
    .spinner-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      padding: 2.5rem;
      color: var(--pd-brown-700);
      font-size: 0.9rem;
    }
    .spinner {
      width: 34px;
      height: 34px;
      border: 3px solid var(--pd-pastel-pink);
      border-top-color: var(--pd-dusty-rose);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class LoadingSpinnerComponent {
  @Input() label = 'Cargando recetas...';
}
