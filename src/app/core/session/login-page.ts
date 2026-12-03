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
        <div class="login-form-panel">
          <h2>Iniciar sesión</h2>
          <p>Ingresa con tu correo electrónico y contraseña.</p>
          @if (error()) {
            <div class="login-error" role="alert">{{ error() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="form-field">
              <label for="email">Correo electrónico</label>
              <input id="email" type="email" formControlName="email" autocomplete="username" [attr.aria-invalid]="showError('email')" [attr.aria-describedby]="showError('email') ? 'email-error' : null" />
              @if (showError('email')) {
                <span class="form-field__error" id="email-error">Ingresa un correo electrónico válido.</span>
              }
            </div>
            <div class="form-field">
              <label for="password">Contraseña</label>
              <input id="password" type="password" formControlName="password" autocomplete="current-password" [attr.aria-invalid]="showError('password')" [attr.aria-describedby]="showError('password') ? 'password-error' : null" />
              @if (showError('password')) {
                <span class="form-field__error" id="password-error">Ingresa tu contraseña.</span>
              }
            </div>
            <button class="button login-submit" type="submit" [disabled]="loading()">{{ loading() ? 'Ingresando…' : 'Ingresar' }}</button>
          </form>
          @if (useMock) {
            <p class="login-demo">Modo demostración: usa cualquier correo electrónico y la contraseña <strong>{{ demoPassword }}</strong>.</p>
          }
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
      grid-template-columns: repeat(2, minmax(0, 1fr));
      width: min(860px, 100%);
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
      gap: var(--space-md);
      padding: 48px;
      background: var(--brand-gradient);
      color: var(--surface);
    }
    .login-brand__mark {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border: 1px solid currentColor;
      border-radius: var(--radius-md);
      font-weight: 700;
    }
    .login-brand__name {
      margin: 0;
      font-weight: 700;
    }
    .login-brand h1 {
      margin: 0;
      color: inherit;
    }
    .login-brand p:last-child {
      margin: 0;
    }
    .login-form-panel {
      padding: 48px;
    }
    .login-form-panel h2 {
      margin: 0;
    }
    .login-form-panel > p {
      color: var(--text-secondary);
    }
    form {
      display: grid;
      gap: var(--space-md);
      margin-top: var(--space-lg);
    }
    .login-submit {
      margin-top: var(--space-sm);
    }
    .login-error {
      padding: var(--space-sm);
      border-radius: var(--radius-sm);
      background: var(--soft-background);
      color: var(--error);
    }
    .login-demo {
      margin-top: var(--space-lg);
      font-size: 12px;
    }
    @media (max-width: 700px) {
      .login-card {
        grid-template-columns: 1fr;
      }
      .login-brand, .login-form-panel {
        padding: var(--space-lg);
      }
    }
  `,
})
export class LoginPage {
  readonly returnUrl = input<string>();
  protected readonly useMock = environment.useMock;
  protected readonly demoPassword = DEMO_PASSWORD;
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  private readonly builder = inject(NonNullableFormBuilder);
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);

  protected readonly form = this.builder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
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
    return value?.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\') && !value.startsWith('/login') ? value : '/';
  }
}
