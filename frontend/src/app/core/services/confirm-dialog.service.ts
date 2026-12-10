import { Injectable, signal } from '@angular/core';
import { ConfirmDialogData } from '../models/pantry.model';

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  readonly dialogData = signal<ConfirmDialogData | null>(null);
  private resolver: ((confirmed: boolean) => void) | null = null;

  confirm(data: ConfirmDialogData): Promise<boolean> {
    this.dialogData.set(data);
    return new Promise<boolean>((resolve) => {
      this.resolver = resolve;
    });
  }

  close(result: boolean): void {
    this.dialogData.set(null);
    if (this.resolver) {
      this.resolver(result);
      this.resolver = null;
    }
  }
}
