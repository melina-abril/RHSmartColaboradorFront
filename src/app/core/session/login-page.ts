import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { errorMessage } from '../http/api-error';
import { CurrentUser, DEMO_PASSWORD } from './current-user';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <main class="login">
      <section class="login__intro" aria-labelledby="welcome-title">
        <div class="login__intro-content">
          <span class="login__brand">Colaborador</span>
          <h1 id="welcome-title">Tu información laboral, en un solo lugar</h1>
          <p>Consulta tus gestiones y mantente al día desde tu espacio personal.</p>
        </div>
      </section>
      <section class="login__panel" aria-labelledby="login-title">
        <div class="login__form-container">
          <h2 id="login-title">Iniciar sesión</h2>
          <p class="login__hint">Ingresa con tu cuenta para continuar.</p>

          @if (error()) {
            <div class="login__error" role="alert">{{ error() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="form-field">
              <label for="login-email">Correo electrónico</label>
              <input id="login-email" type="email" autocomplete="username" formControlName="email"
                [attr.aria-invalid]="showError('email')"
                [attr.aria-describedby]="showError('email') ? 'login-email-error' : null" />
              @if (showError('email')) {
                <span id="login-email-error" class="form-field__error">Ingresa un correo electrónico válido.</span>
              }
            </div>
            <div class="form-field">
              <label for="login-password">Contraseña</label>
              <input id="login-password" type="password" autocomplete="current-password" formControlName="password"
                [attr.aria-invalid]="showError('password')"
                [attr.aria-describedby]="showError('password') ? 'login-password-error' : null" />
              @if (showError('password')) {
                <span id="login-password-error" class="form-field__error">Ingresa tu contraseña.</span>
              }
            </div>
            <button class="button login__submit" type="submit" [disabled]="loading()">
              {{ loading() ? 'Ingresando…' : 'Ingresar' }}
            </button>
          </form>

          @if (useMock) {
            <p class="login__demo">Modo demostración: usa cualquier correo electrónico y la contraseña <strong>{{ demoPassword }}</strong>.</p>
          }
        </div>
      </section>
    </main>
  `,
  styles: [`
    .login {
      display: grid;
      grid-template-columns: 1fr 1fr;
      width: 100%;
      min-height: 100dvh;
      background: var(--surface);
      color: var(--text-primary);
    }

    .login__intro,
    .login__panel {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-xl);
    }

    .login__intro {
      background: var(--soft-background);
    }

    .login__intro-content,
    .login__form-container {
      width: 100%;
      max-width: 26rem;
    }

    .login__brand {
      color: var(--primary);
      font-weight: 700;
    }

    .login__intro h1 {
      margin: var(--space-lg) 0 var(--space-md);
      font-size: clamp(1.6rem, 3vw, 2.4rem);
      line-height: 1.2;
    }

    .login__intro p,
    .login__hint,
    .login__demo {
      color: var(--text-secondary);
      line-height: 1.5;
    }

    .login__form-container h2 {
      margin: 0 0 var(--space-sm);
      font-size: 1.5rem;
    }

    .login__hint {
      margin: 0 0 var(--space-lg);
    }

    .login__form-container form {
      display: grid;
      gap: var(--space-md);
    }

    .login__submit {
      width: 100%;
      justify-content: center;
    }

    .login__error {
      margin-bottom: var(--space-md);
      padding: var(--space-sm) var(--space-md);
      border: 1px solid var(--error);
      border-radius: var(--radius);
      color: var(--error);
    }

    .login__demo {
      margin-top: var(--space-lg);
      font-size: 0.875rem;
    }

    @media (max-width: 700px) {
      .login {
        grid-template-columns: 1fr;
      }

      .login__intro,
      .login__panel {
        padding: var(--space-lg);
      }
    }
  `]
})
export class LoginPage {
  private readonly builder = inject(NonNullableFormBuilder);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);

  readonly returnUrl = input<string>();
  readonly useMock = environment.useMock;
  readonly demoPassword = DEMO_PASSWORD;
  readonly error = signal('');
  readonly loading = signal(false);
  readonly form = this.builder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  showError(field: 'email' | 'password'): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  submit(): void {
    if (this.loading()) {
      return;
    }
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
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(error));
      }
    });
  }

  private safeReturnUrl(value: string | undefined): string {
    if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
      return '/';
    }
    return value;
  }
}
