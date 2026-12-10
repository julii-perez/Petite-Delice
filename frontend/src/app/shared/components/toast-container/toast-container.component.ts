import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast-item" [class]="'toast-' + toast.type">
          <span class="toast-icon">
            @switch (toast.type) {
              @case ('success') { ✓ }
              @case ('error') { ✕ }
              @case ('warning') { ! }
              @default { ✦ }
            }
          </span>
          <span class="toast-msg">{{ toast.message }}</span>
          <button type="button" class="toast-close" (click)="toastService.dismiss(toast.id)" aria-label="Cerrar">×</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      top: 1.25rem;
      right: 1.25rem;
      z-index: 2000;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      max-width: 360px;
      width: calc(100vw - 2rem);
    }
    .toast-item {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      padding: 0.85rem 1rem;
      border-radius: 14px;
      box-shadow: 0 10px 28px rgba(66, 47, 43, 0.12);
      font-size: 0.88rem;
      font-weight: 500;
      animation: fadeSlideUp 0.2s ease-out;
      border: 1px solid rgba(0,0,0,0.06);
    }
    .toast-success { background: var(--pd-success-bg); color: var(--pd-success-text); }
    .toast-error { background: var(--pd-error-bg); color: var(--pd-error-text); }
    .toast-warning { background: var(--pd-warning-bg); color: var(--pd-warning-text); }
    .toast-info { background: var(--pd-warm-white); color: var(--pd-brown-900); border-color: var(--pd-pastel-pink); }
    .toast-icon { font-weight: 700; font-size: 0.95rem; }
    .toast-msg { flex: 1; }
    .toast-close {
      background: transparent;
      border: none;
      font-size: 1.2rem;
      line-height: 1;
      cursor: pointer;
      color: inherit;
      opacity: 0.7;
    }
    .toast-close:hover { opacity: 1; }
  `]
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
