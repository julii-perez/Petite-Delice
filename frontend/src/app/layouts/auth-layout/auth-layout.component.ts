import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, ImageFallbackDirective],
  template: `
    <div class="auth-shell">
      <div class="auth-visual">
        <div class="visual-overlay">
          <span class="pill">Cocina salada &amp; Repostería</span>
          <h1>El arte de cocinar con calma y delicadeza</h1>
          <p>
            Descubre recetas artesanales, organiza tu despensa y guarda tus preparaciones favoritas en un solo lugar.
          </p>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/1/17/Macarons_at_Croissant_D%27Or_Patisserie%2C_French_Quarter%2C_New_Orleans.jpg"
            alt="Repostería Petite Délice"
            appImageFallback="assets/images/hero-pastry.svg"
            class="hero-art"
          />
        </div>
      </div>

      <div class="auth-form-pane">
        <div class="auth-form-inner">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 1.05fr 1fr;
      background: var(--pd-cream);
    }
    .auth-visual {
      background: linear-gradient(145deg, var(--pd-pastel-pink-soft) 0%, var(--pd-lavender) 55%, var(--pd-beige) 100%);
      padding: 3rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .visual-overlay { max-width: 470px; text-align: center; }
    .pill {
      display: inline-block;
      background: rgba(255, 253, 251, 0.88);
      color: var(--pd-dusty-rose-hover);
      padding: 0.35rem 0.9rem;
      border-radius: var(--pd-radius-pill);
      font-size: 0.78rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      margin-bottom: 1rem;
    }
    h1 { font-size: 2.75rem; line-height: 1.12; margin-bottom: 0.85rem; }
    p { color: var(--pd-brown-700); font-size: 0.96rem; margin-bottom: 1.75rem; }
    .hero-art {
      width: 100%;
      max-width: 390px;
      height: 270px;
      object-fit: cover;
      border-radius: var(--pd-radius-lg);
      box-shadow: var(--pd-shadow-md);
      border: 4px solid rgba(255, 253, 251, 0.85);
    }
    .auth-form-pane {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1.5rem;
      background: var(--pd-warm-white);
    }
    .auth-form-inner { width: 100%; max-width: 430px; }
    @media (max-width: 920px) {
      .auth-shell { grid-template-columns: 1fr; }
      .auth-visual { display: none; }
    }
  `]
})
export class AuthLayoutComponent {}
