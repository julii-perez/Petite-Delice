import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LogoComponent } from '../../../shared/components/logo/logo.component';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pwd = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pwd && confirm && pwd !== confirm ? { mismatch: true } : null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LogoComponent],
  template: `
    <div class="auth-card pd-animate-in">
      <app-logo />
      <h2>Crear cuenta</h2>
      <p class="subtitle">Únete a Petite Délice para guardar recetas y organizar tu cocina.</p>

      @if (auth.error()) {
        <div class="pd-alert pd-alert-error" style="margin-bottom: 1rem;">
          <span>⚠️</span>
          <span>{{ auth.error() }}</span>
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="pd-field">
          <label class="pd-label">Nombre completo</label>
          <input type="text" class="pd-input" formControlName="fullName" placeholder="Ej. Valentina Gómez" />
          @if (invalid('fullName')) {
            <span class="pd-error-msg">Ingresa tu nombre completo (mínimo 3 caracteres).</span>
          }
        </div>

        <div class="grid-2">
          <div class="pd-field">
            <label class="pd-label">Correo electrónico</label>
            <input type="email" class="pd-input" formControlName="email" placeholder="nombre@correo.com" />
            @if (invalid('email')) {
              <span class="pd-error-msg">Ingresa un correo electrónico válido.</span>
            }
          </div>

          <div class="pd-field">
            <label class="pd-label">Nombre de usuario</label>
            <input type="text" class="pd-input" formControlName="username" placeholder="valentina_chef" />
            @if (invalid('username')) {
              <span class="pd-error-msg">Mínimo 3 caracteres sin espacios.</span>
            }
          </div>
        </div>

        <div class="pd-field">
          <label class="pd-label">Contraseña</label>
          <div class="pwd-wrap">
            <input
              [type]="showPwd() ? 'text' : 'password'"
              class="pd-input"
              formControlName="password"
              placeholder="Mín. 8 caracteres, mayúscula, minúscula y número"
            />
            <button type="button" class="toggle-pwd" (click)="showPwd.set(!showPwd())">
              {{ showPwd() ? 'Ocultar' : 'Mostrar' }}
            </button>
          </div>
          @if (invalid('password')) {
            <span class="pd-error-msg">Debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.</span>
          }
        </div>

        <div class="pd-field">
          <label class="pd-label">Confirmar contraseña</label>
          <input type="password" class="pd-input" formControlName="confirmPassword" placeholder="Repite tu contraseña" />
          @if (form.errors?.['mismatch'] && form.controls.confirmPassword.touched) {
            <span class="pd-error-msg">Las contraseñas no coinciden.</span>
          }
        </div>

        <label class="terms-row">
          <input type="checkbox" formControlName="acceptTerms" />
          <span>Acepto los términos de uso y la política de privacidad de Petite Délice.</span>
        </label>
        @if (invalid('acceptTerms')) {
          <span class="pd-error-msg" style="display:block; margin-bottom:0.8rem;">Debes aceptar los términos para continuar.</span>
        }

        <button type="submit" class="pd-btn pd-btn-primary full-width" [disabled]="auth.loading()">
          {{ auth.loading() ? 'Creando cuenta...' : 'Registrarme' }}
        </button>
      </form>

      <p class="bottom-link">
        ¿Ya tienes cuenta?
        <a routerLink="/auth/login">Inicia sesión</a>
      </p>
    </div>
  `,
  styles: [`
    h2 { font-size: 2rem; margin: 1rem 0 0.25rem; }
    .subtitle { color: var(--pd-brown-700); margin: 0 0 1rem; font-size: 0.9rem; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    .pwd-wrap { position: relative; }
    .pwd-wrap .pd-input { padding-right: 4.8rem; }
    .toggle-pwd {
      position: absolute; right: 0.6rem; top: 50%; transform: translateY(-50%);
      background: var(--pd-beige); border: none; border-radius: 8px;
      padding: 0.28rem 0.6rem; font-size: 0.76rem; font-weight: 600; cursor: pointer;
    }
    .terms-row {
      display: flex; align-items: flex-start; gap: 0.55rem;
      font-size: 0.82rem; color: var(--pd-brown-700); margin-bottom: 1rem; cursor: pointer;
    }
    .full-width { width: 100%; }
    .bottom-link { text-align: center; margin-top: 1.15rem; font-size: 0.9rem; color: var(--pd-brown-700); }
    .bottom-link a { font-weight: 700; }
    @media (max-width: 540px) { .grid-2 { grid-template-columns: 1fr; } }
  `]
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  readonly auth = inject(AuthService);
  readonly showPwd = signal(false);

  readonly form = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      username: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^\S+$/)]],
      password: ['', [Validators.required, Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/)]],
      confirmPassword: ['', [Validators.required]],
      acceptTerms: [false, [Validators.requiredTrue]]
    },
    { validators: passwordsMatchValidator }
  );

  invalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.dirty || c.touched);
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { fullName, email, username, password } = this.form.getRawValue();
    await this.auth.register({ fullName, email, username, password });
  }
}
