import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-logo',
  standalone: true,
  template: `
    <div class="logo-wrap" [class.compact]="compact">
      <div class="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="34" height="34" fill="none">
          <rect width="40" height="40" rx="12" fill="#F8DDE4"/>
          <path d="M12 24C12 18 15.5 13 20 13C24.5 13 28 18 28 24H12Z" fill="#FFFDFB" stroke="#C98A99" stroke-width="2"/>
          <circle cx="20" cy="11.5" r="2.5" fill="#C98A99"/>
          <path d="M10 26.5H30" stroke="#6E5650" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="logo-text">
        <span class="brand">Petite Délice</span>
        @if (!compact) {
          <span class="tagline">Atelier Gastronómico</span>
        }
      </div>
    </div>
  `,
  styles: [`
    .logo-wrap { display: inline-flex; align-items: center; gap: 0.7rem; }
    .logo-text { display: flex; flex-direction: column; line-height: 1.1; }
    .brand {
      font-family: var(--pd-font-display);
      font-size: 1.55rem;
      font-weight: 700;
      color: var(--pd-brown-900);
      letter-spacing: 0.01em;
    }
    .compact .brand { font-size: 1.3rem; }
    .tagline {
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: var(--pd-dusty-rose-hover);
      font-weight: 600;
    }
  `]
})
export class LogoComponent {
  @Input() compact = false;
}
