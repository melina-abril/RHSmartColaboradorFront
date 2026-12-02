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
        <div class="login-brand">
          <span class="login-brand__mark" aria-hidden="true">RH</span>
          <p class="login-brand__name">RH smart</p>
          <h1 id="login-title">Portal del colaborador</h1>
          <p>Consulta tu información laboral y sigue tus gestiones en un solo lugar.</p>
        </div>
        <div class="login-form-area">
          <h2>Iniciar sesión</h2>
          <p>Ingresa con tu correo y contraseña para continuar.</p>
          @if (useMock) {
            <p class="demo-notice">Modo demostración: usa cualquier correo y la contraseña {{ demoPassword }}.</p>
          }
          @if (error()) {
            <div class="login-error" role="alert">{{ error() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="form-field">
              <label for="login-email">Correo electrónico</label>
              <input id="login-email" type="email" autocomplete="username" formControlName="email"
                [attr.aria-invalid]="showError('email')" aria-describedby="login-email-error" />
              @if (showError('email')) {
                <span id="login-email-error" class="form-field__error">Ingresa un correo electrónico válido.</span>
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
            <button type="submit" class="btn-primary login-submit" [disabled]="loading()">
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
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      width: min(880px, 100%);
      overflow: hidden;
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      background: var(--surface);
      box-shadow: var(--shadow-card);
    }
    .login-brand {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 48px;
      background: var(--brand-gradient);
      color: var(--surface);
    }
    .login-brand__mark {
      display: grid;
      place-items: center;
      width: 52px;
      height: 52px;
      border: 1px solid currentColor;
      border-radius: var(--radius-md);
      font-weight: 700;
    }
    .login-brand__name {
      margin: 24px 0 8px;
      font-weight: 600;
    }
    .login-brand h1 {
      margin: 0;
      color: inherit;
    }
    .login-brand p:last-child {
      line-height: 1.6;
    }
    .login-form-area {
      padding: 48px;
    }
    .login-form-area h2 {
      margin: 0;
    }
    .login-form-area > p {
      color: var(--text-secondary);
    }
    .demo-notice {
      padding: var(--space-sm);
      border-radius: var(--radius-sm);
      background: var(--soft-background);
    }
    .login-error {
      margin: var(--space-md) 0;
      padding: var(--space-sm);
      border: 1px solid var(--error);
      border-radius: var(--radius-sm);
      color: var(--error);
    }
    form {
      display: grid;
      gap: var(--space-md);
      margin-top: var(--space-lg);
    }
    .login-submit {
      width: 100%;
      margin-top: var(--space-sm);
    }
    @media (max-width: 700px) {
      .login-card {
        grid-template-columns: 1fr;
      }
      .login-brand, .login-form-area {
        padding: var(--space-lg);
      }
    }
  `,
})
export class LoginPage {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);

  readonly returnUrl = input<string>();
  protected readonly useMock = environment.useMock;
  protected readonly demoPassword = DEMO_PASSWORD;
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected showError(field: 'email' | 'password'): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  protected submit(): void {
    if (this.loading()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set('');
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.currentUser.login(email, password).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl(this.safeReturnUrl(this.returnUrl()));
      },
      error: (cause: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(cause));
      },
    });
  }

  private safeReturnUrl(value: string | undefined): string {
    if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\') || value.startsWith('/login')) {
      return '/';
    }
    return value;
  }
}
