import { Component, inject } from '@angular/core';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (dialog.dialogData(); as data) {
      <div class="modal-backdrop" (click)="dialog.close(false)">
        <div class="modal-card pd-card pd-animate-in" (click)="$event.stopPropagation()" role="dialog" aria-modal="true">
          <h3>{{ data.title }}</h3>
          <p>{{ data.message }}</p>
          <div class="modal-actions">
            <button type="button" class="pd-btn pd-btn-secondary" (click)="dialog.close(false)">
              {{ data.cancelText || 'Cancelar' }}
            </button>
            <button
              type="button"
              class="pd-btn"
              [class.pd-btn-danger]="data.danger"
              [class.pd-btn-primary]="!data.danger"
              (click)="dialog.close(true)">
              {{ data.confirmText || 'Confirmar' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(66, 47, 43, 0.36);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      z-index: 2100;
    }
    .modal-card {
      max-width: 420px;
      width: 100%;
      padding: 1.6rem;
    }
    h3 { font-size: 1.45rem; margin-bottom: 0.5rem; }
    p { color: var(--pd-brown-700); margin: 0 0 1.4rem; font-size: 0.94rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; }
  `]
})
export class ConfirmDialogComponent {
  readonly dialog = inject(ConfirmDialogService);
}
