import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LogoComponent } from '../../../shared/components/logo/logo.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LogoComponent],
  template: `
    <div class="auth-card pd-animate-in">
      <app-logo />
      <h2>Iniciar sesión</h2>
      <p class="subtitle">Bienvenido de nuevo a tu espacio culinario.</p>

      @if (auth.error()) {
        <div class="pd-alert pd-alert-error" style="margin-bottom: 1rem;">
          <span>⚠️</span>
          <span>{{ auth.error() }}</span>
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="pd-field">
          <label class="pd-label" for="identifier">Correo electrónico o nombre de usuario</label>
          <input
            id="identifier"
            type="text"
            class="pd-input"
            formControlName="identifier"
            placeholder="ejemplo@correo.com o tu_usuario"
            [class.invalid]="showError('identifier')"
          />
          @if (showError('identifier')) {
            <span class="pd-error-msg">Ingresa tu correo electrónico o nombre de usuario.</span>
          }
        </div>

        <div class="pd-field">
          <label class="pd-label" for="password">Contraseña</label>
          <div class="pwd-wrap">
            <input
              id="password"
              [type]="showPassword() ? 'text' : 'password'"
              class="pd-input"
              formControlName="password"
              placeholder="Ingresa tu contraseña"
              [class.invalid]="showError('password')"
            />
            <button type="button" class="toggle-pwd" (click)="showPassword.set(!showPassword())">
              {{ showPassword() ? 'Ocultar' : 'Mostrar' }}
            </button>
          </div>
          @if (showError('password')) {
            <span class="pd-error-msg">La contraseña es obligatoria.</span>
          }
        </div>

        <div class="row-links">
          <button type="button" class="text-link" (click)="recoveryOpen.set(true)">
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        <button type="submit" class="pd-btn pd-btn-primary full-width" [disabled]="auth.loading()">
          {{ auth.loading() ? 'Ingresando...' : 'Iniciar sesión' }}
        </button>
      </form>

      <p class="bottom-link">
        ¿Aún no tienes cuenta?
        <a routerLink="/auth/registro">Regístrate aquí</a>
      </p>
    </div>

    @if (recoveryOpen()) {
      <div class="modal-backdrop" (click)="recoveryOpen.set(false)">
        <div class="modal-card pd-card pd-animate-in" (click)="$event.stopPropagation()">
          <h3>Recuperar contraseña</h3>
          <p class="subtitle">Verifica tu correo electrónico y nombre de usuario para asignar una nueva contraseña.</p>
          <form [formGroup]="recoveryForm" (ngSubmit)="onRecover()">
            <div class="pd-field">
              <label class="pd-label">Correo electrónico</label>
              <input type="email" class="pd-input" formControlName="email" placeholder="tu@correo.com" />
            </div>
            <div class="pd-field">
              <label class="pd-label">Nombre de usuario</label>
              <input type="text" class="pd-input" formControlName="username" placeholder="tu_usuario" />
            </div>
            <div class="pd-field">
              <label class="pd-label">Nueva contraseña (mín. 8 caracteres)</label>
              <input type="password" class="pd-input" formControlName="newPassword" placeholder="Nueva contraseña" />
            </div>
            <div class="modal-actions">
              <button type="button" class="pd-btn pd-btn-secondary" (click)="recoveryOpen.set(false)">Cancelar</button>
              <button type="submit" class="pd-btn pd-btn-primary" [disabled]="recoveryForm.invalid">Actualizar</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    h2 { font-size: 2.1rem; margin: 1.25rem 0 0.25rem; }
    .subtitle { color: var(--pd-brown-700); margin: 0 0 1.4rem; font-size: 0.94rem; }
    .pwd-wrap { position: relative; }
    .pwd-wrap .pd-input { padding-right: 4.8rem; }
    .toggle-pwd {
      position: absolute; right: 0.6rem; top: 50%; transform: translateY(-50%);
      background: var(--pd-beige); border: none; border-radius: 8px;
      padding: 0.28rem 0.6rem; font-size: 0.76rem; font-weight: 600;
      color: var(--pd-brown-700); cursor: pointer;
    }
    .row-links { display: flex; justify-content: flex-end; margin-bottom: 1.1rem; }
    .text-link { background: none; border: none; color: var(--pd-dusty-rose-hover); font-size: 0.84rem; font-weight: 600; cursor: pointer; }
    .full-width { width: 100%; }
    .bottom-link { text-align: center; margin-top: 1.5rem; font-size: 0.92rem; color: var(--pd-brown-700); }
    .bottom-link a { font-weight: 700; }
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(66, 47, 43, 0.35);
      display: flex; align-items: center; justify-content: center; padding: 1rem; z-index: 2000;
    }
    .modal-card { max-width: 430px; width: 100%; padding: 1.6rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.6rem; margin-top: 0.5rem; }
  `]
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  readonly auth = inject(AuthService);

  readonly showPassword = signal(false);
  readonly recoveryOpen = signal(false);

  readonly form = this.fb.nonNullable.group({
    identifier: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  readonly recoveryForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    username: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(8)]]
  });

  showError(controlName: 'identifier' | 'password'): boolean {
    const ctrl = this.form.controls[controlName];
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { identifier, password } = this.form.getRawValue();
    if (identifier.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim())) {
      this.auth.error.set('El formato del correo electrónico no es válido.');
      return;
    }
    await this.auth.login({ identifier, password });
  }

  async onRecover(): Promise<void> {
    if (this.recoveryForm.invalid) return;
    const { email, username, newPassword } = this.recoveryForm.getRawValue();
    const ok = await this.auth.resetPassword(email, username, newPassword);
    if (ok) {
      this.recoveryOpen.set(false);
      this.recoveryForm.reset();
    }
  }
}
