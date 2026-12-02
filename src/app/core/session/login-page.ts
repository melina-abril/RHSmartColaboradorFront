import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { errorMessage } from '../http/api-error';
import { CurrentUser, DEMO_PASSWORD } from './current-user';

function safeReturnUrl(value: string | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || value.startsWith('/login')) return '/';
  return value;
}

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="login-page">
      <section class="login-card" aria-labelledby="login-title">
        <div class="login-card__brand">
          <span class="login-card__mark" aria-hidden="true">C</span>
          <p class="login-card__brand-name">Colaborador</p>
          <p>Tu información laboral, en un solo lugar.</p>
        </div>
        <div class="login-card__form-panel">
          <h1 id="login-title">Iniciar sesión</h1>
          <p class="login-card__intro">Ingresa con tu correo y contraseña.</p>
          @if (error()) {
            <div class="error-alert" role="alert">{{ error() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="form-field">
              <label for="login-email">Correo electrónico</label>
              <input id="login-email" type="email" formControlName="email" autocomplete="username" [attr.aria-invalid]="showError('email')" [attr.aria-describedby]="showError('email') ? 'login-email-error' : null" />
              @if (showError('email')) {
                <span id="login-email-error" class="form-field__error">Ingresa un correo válido.</span>
              }
            </div>
            <div class="form-field">
              <label for="login-password">Contraseña</label>
              <input id="login-password" type="password" formControlName="password" autocomplete="current-password" [attr.aria-invalid]="showError('password')" [attr.aria-describedby]="showError('password') ? 'login-password-error' : null" />
              @if (showError('password')) {
                <span id="login-password-error" class="form-field__error">Ingresa tu contraseña.</span>
              }
            </div>
            <button class="button login-card__submit" type="submit" [disabled]="loading()">{{ loading() ? 'Ingresando…' : 'Ingresar' }}</button>
          </form>
          @if (isMock) {
            <p class="login-card__demo">Modo demostración: usa cualquier correo y la contraseña <strong>{{ demoPassword }}</strong>.</p>
          }
        </div>
      </section>
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; }
    .login-page { display: grid; min-height: 100dvh; place-items: center; padding: var(--space-lg); background: var(--color-background); }
    .login-card { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); width: min(100%, 52rem); overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: var(--shadow-card); }
    .login-card__brand { display: flex; flex-direction: column; justify-content: center; padding: var(--space-lg); background: var(--brand-gradient); color: var(--color-on-primary); }
    .login-card__mark { display: grid; width: 3rem; height: 3rem; place-items: center; border: 1px solid currentColor; border-radius: var(--radius); font-size: 1.5rem; font-weight: 700; }
    .login-card__brand-name { margin-bottom: 0; font-size: 1.5rem; font-weight: 700; }
    .login-card__form-panel { padding: var(--space-lg); }
    h1 { margin: 0; }
    .login-card__intro, .login-card__demo { color: var(--color-text-muted); }
    form { display: grid; gap: var(--space-md); margin-top: var(--space-lg); }
    input { width: 100%; }
    .login-card__submit { width: 100%; }
    .login-card__demo { margin-bottom: 0; font-size: 0.875rem; }
    @media (max-width: 640px) { .login-page { padding: var(--space-md); } .login-card { grid-template-columns: 1fr; } .login-card__brand, .login-card__form-panel { padding: var(--space-md); } }
  `,
})
export class LoginPage {
  readonly returnUrl = input<string>();
  protected readonly isMock = environment.useMock;
  protected readonly demoPassword = DEMO_PASSWORD;
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly submitted = signal(false);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly builder = inject(NonNullableFormBuilder);
  protected readonly form = this.builder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected showError(field: 'email' | 'password'): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || this.submitted());
  }

  protected submit(): void {
    if (this.loading()) return;
    this.submitted.set(true);
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.currentUser.login(email.trim(), password).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl(safeReturnUrl(this.returnUrl()));
      },
      error: (cause: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(cause));
      },
    });
  }
}
