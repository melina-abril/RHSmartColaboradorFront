import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { errorMessage } from '../http/api-error';
import { CurrentUser, DEMO_PASSWORD } from './current-user';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="login-page">
      <section class="login-card" aria-labelledby="login-title">
        <div class="login-card__brand">
          <span class="login-card__mark" aria-hidden="true">RH</span>
          <p class="login-card__brand-name">RH smart</p>
          <p>Portal del colaborador</p>
        </div>
        <div class="login-card__form">
          <h1 id="login-title">Iniciar sesión</h1>
          <p>Ingresa con el correo asociado a tu legajo y tu contraseña.</p>
          @if (useMock) {
            <p class="login-card__notice">Modo demostración: usa cualquier correo y la contraseña {{ demoPassword }}.</p>
          }
          @if (error()) {
            <div class="error-alert" role="alert">{{ error() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="form-field">
              <label for="login-email">Correo electrónico</label>
              <input id="login-email" type="email" autocomplete="username" formControlName="email"
                [attr.aria-invalid]="showError('email')" aria-describedby="login-email-error" />
              @if (showError('email')) {
                <span id="login-email-error" class="form-field__error">Ingresa un correo válido.</span>
              }
            </div>
            <div class="form-field">
              <label for="login-password">Contraseña</label>
              <input id="login-password" type="password" autocomplete="current-password" formControlName="password"
                [attr.aria-invalid]="showError('password')" aria-describedby="login-password-error" />
              @if (showError('password')) {
                <span id="login-password-error" class="form-field__error">Ingresa tu contraseña.</span>
              }
            </div>
            <button class="button login-card__submit" type="submit" [disabled]="loading()">
              {{ loading() ? 'Ingresando…' : 'Ingresar' }}
            </button>
          </form>
        </div>
      </section>
    </main>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100dvh;
    }
    .login-page {
      display: grid;
      place-items: center;
      min-height: 100dvh;
      padding: var(--space-lg);
      background: var(--background);
    }
    .login-card {
      display: grid;
      grid-template-columns: minmax(14rem, 1fr) minmax(18rem, 1.2fr);
      width: min(55rem, 100%);
      overflow: hidden;
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      background: var(--surface);
      box-shadow: var(--shadow-card);
    }
    .login-card__brand {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: var(--space-lg);
      background: var(--brand-gradient);
      color: var(--surface);
    }
    .login-card__mark {
      display: grid;
      place-items: center;
      width: 3rem;
      height: 3rem;
      border: 1px solid var(--surface);
      border-radius: var(--radius-md);
      font-weight: 700;
    }
    .login-card__brand-name {
      margin-bottom: 0;
      font-size: 1.75rem;
      font-weight: 700;
    }
    .login-card__form {
      padding: clamp(1.5rem, 5vw, 3rem);
    }
    .login-card__form h1 {
      margin-top: 0;
    }
    .login-card__form > p {
      color: var(--text-secondary);
    }
    .login-card__notice {
      padding: var(--space-sm);
      border-radius: var(--radius-sm);
      background: var(--soft-background);
    }
    .login-card__form form {
      display: grid;
      gap: var(--space-md);
      margin-top: var(--space-lg);
    }
    .login-card__submit {
      width: 100%;
    }
    @media (max-width: 640px) {
      .login-card {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class LoginPage {
  readonly returnUrl = input<string>();
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });
  protected readonly error = signal('');
  protected readonly loading = signal(false);
  protected readonly useMock = environment.useMock;
  protected readonly demoPassword = DEMO_PASSWORD;
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);

  protected showError(field: 'email' | 'password'): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  protected submit(): void {
    if (this.loading()) return;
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
        void this.router.navigateByUrl(this.safeReturnUrl(this.returnUrl()));
      },
      error: (failure: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(failure));
      },
    });
  }

  private safeReturnUrl(value: string | undefined): string {
    if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || value.startsWith('/login')) {
      return '/';
    }
    return value;
  }
}
