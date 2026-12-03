import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { ReactiveFormsModule, NonNullableFormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { errorMessage } from '../http/api-error';
import { CurrentUser, DEMO_PASSWORD } from './current-user';

function safeReturnUrl(value: string | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || /[\r\n]/.test(value)) return '/';
  if (value === '/login' || value.startsWith('/login?') || value.startsWith('/login/')) return '/';
  return value;
}

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="login-page">
      <div class="login-layout">
        <section class="login-introduction" aria-labelledby="portal-title">
          <span class="login-introduction__mark" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 27 27" fill="none">
              <path d="M5 5h7v7H5zM15 5h7v7h-7zM5 15h7v7H5z" fill="currentColor" />
              <path d="M15 15h7v7h-7z" fill="currentColor" opacity=".55" />
            </svg>
          </span>
          <p class="login-introduction__brand">RH smart</p>
          <h1 id="portal-title">Tu información laboral, en un solo lugar</h1>
          <p>Consulta tus beneficios, vacaciones y solicitudes cuando lo necesites.</p>
        </section>

        <section class="login-card" aria-labelledby="login-title">
          <p class="login-card__eyebrow">PORTAL DEL COLABORADOR</p>
          <h2 id="login-title">Iniciar sesión</h2>
          <p class="login-card__description">Ingresa con el correo y la contraseña de tu cuenta.</p>

          @if (error()) {
            <div class="login-card__error" role="alert">{{ error() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="login-field">
              <label for="login-email">Correo electrónico</label>
              <input id="login-email" type="email" autocomplete="username" formControlName="email"
                [attr.aria-invalid]="showError('email')" [attr.aria-describedby]="showError('email') ? 'login-email-error' : null" />
              @if (showError('email')) {
                <span id="login-email-error" class="login-field__error">Ingresa un correo electrónico válido.</span>
              }
            </div>
            <div class="login-field">
              <label for="login-password">Contraseña</label>
              <input id="login-password" type="password" autocomplete="current-password" formControlName="password"
                [attr.aria-invalid]="showError('password')" [attr.aria-describedby]="showError('password') ? 'login-password-error' : null" />
              @if (showError('password')) {
                <span id="login-password-error" class="login-field__error">Ingresa tu contraseña.</span>
              }
            </div>
            <button class="btn-primary login-card__submit" type="submit" [disabled]="loading()">
              {{ loading() ? 'Ingresando…' : 'Ingresar' }}
            </button>
          </form>

          @if (useMock) {
            <p class="login-card__demo">Modo demostración: usa cualquier correo electrónico y la contraseña <strong>{{ demoPassword }}</strong>.</p>
          }
        </section>
      </div>
    </main>
  `,
  styles: `
    :host {
      display: block;
      flex: 1 1 auto;
    }
    .login-page {
      display: grid;
      place-items: center;
      min-height: 100dvh;
      padding: 24px;
      background: var(--background);
    }
    .login-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      width: min(960px, 100%);
      overflow: hidden;
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-card);
    }
    .login-introduction {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: clamp(32px, 6vw, 72px);
      background: var(--brand-gradient);
      color: var(--surface);
    }
    .login-introduction__mark {
      display: inline-flex;
      align-self: flex-start;
    }
    .login-introduction__brand {
      margin: 12px 0 44px;
      font-size: 19px;
      font-weight: 700;
    }
    .login-introduction h1 {
      margin: 0 0 18px;
      color: var(--surface);
      font-size: clamp(27px, 3vw, 38px);
      line-height: 1.2;
    }
    .login-introduction > p:last-child {
      margin: 0;
      line-height: 1.7;
    }
    .login-card {
      padding: clamp(32px, 6vw, 72px);
      background: var(--surface);
    }
    .login-card__eyebrow {
      margin: 0 0 12px;
      color: var(--accent);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: .08em;
    }
    .login-card h2 {
      margin: 0 0 8px;
      font-size: 27px;
    }
    .login-card__description {
      margin: 0 0 28px;
      color: var(--text-secondary);
    }
    .login-card__error {
      margin-bottom: 18px;
      padding: 12px;
      border: 1px solid var(--error);
      border-radius: var(--radius-sm);
      color: var(--error);
    }
    .login-field {
      display: grid;
      gap: 7px;
      margin-bottom: 20px;
    }
    .login-field input {
      width: 100%;
      min-height: 44px;
    }
    .login-field__error {
      color: var(--error);
      font-size: 12px;
    }
    .login-card__submit {
      width: 100%;
      min-height: 44px;
      margin-top: 6px;
    }
    .login-card__demo {
      margin: 24px 0 0;
      padding: 14px;
      border-radius: var(--radius-sm);
      background: var(--soft-background);
      color: var(--text-secondary);
      font-size: 13px;
    }
    @media (max-width: 700px) {
      .login-layout {
        grid-template-columns: 1fr;
      }
      .login-introduction__brand {
        margin-bottom: 16px;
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
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set('');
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
