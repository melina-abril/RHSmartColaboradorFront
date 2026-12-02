import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { errorMessage } from '../http/api-error';
import { CurrentUser, DEMO_PASSWORD } from './current-user';

function safeReturnUrl(value: string | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/home';
  if (value === '/login' || value.startsWith('/login?') || value.startsWith('/login/')) return '/home';
  return value;
}

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="login-page">
      <div class="login-card">
        <section class="login-brand" aria-label="Portal del colaborador">
          <span class="login-brand__mark" aria-hidden="true">RH</span>
          <p class="login-brand__eyebrow">RH smart</p>
          <h1>Tu espacio de trabajo, en un solo lugar</h1>
          <p>Consulta tus beneficios, solicitudes y novedades desde el Portal del colaborador.</p>
        </section>
        <section class="login-form" aria-labelledby="login-title">
          <p class="login-form__eyebrow">PORTAL DEL COLABORADOR</p>
          <h2 id="login-title">Iniciar sesión</h2>
          <p class="login-form__intro">Ingresa con el correo y la contraseña de tu cuenta.</p>
          @if (useMock) {
            <p class="login-form__demo">Modo demostración: usa cualquier correo y la contraseña <strong>{{ demoPassword }}</strong>.</p>
          }
          @if (error()) {
            <p class="login-form__error" role="alert">{{ error() }}</p>
          }
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="login-form__field">
              <label for="login-email">Correo electrónico</label>
              <input id="login-email" type="email" autocomplete="username" formControlName="email" [attr.aria-invalid]="showError('email')" aria-describedby="login-email-error" />
              @if (showError('email')) { <span id="login-email-error" class="login-form__validation">Ingresa un correo electrónico válido.</span> }
            </div>
            <div class="login-form__field">
              <label for="login-password">Contraseña</label>
              <input id="login-password" type="password" autocomplete="current-password" formControlName="password" [attr.aria-invalid]="showError('password')" aria-describedby="login-password-error" />
              @if (showError('password')) { <span id="login-password-error" class="login-form__validation">Ingresa tu contraseña.</span> }
            </div>
            <button class="btn-primary login-form__submit" type="submit" [disabled]="loading()">{{ loading() ? 'Ingresando…' : 'Ingresar' }}</button>
          </form>
        </section>
      </div>
    </main>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100dvh;
    }
    .login-page {
      display: grid;
      min-height: 100dvh;
      place-items: center;
      padding: var(--space-lg);
      background: var(--background);
    }
    .login-card {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      width: min(900px, 100%);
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
      padding: clamp(2rem, 5vw, 4rem);
      background: var(--brand-gradient);
      color: var(--surface);
    }
    .login-brand__mark {
      display: grid;
      width: 52px;
      height: 52px;
      place-items: center;
      border: 1px solid currentColor;
      border-radius: var(--radius-md);
      font-size: 18px;
      font-weight: 700;
    }
    .login-brand__eyebrow {
      margin-top: 2rem;
      font-weight: 700;
    }
    .login-brand h1 {
      color: inherit;
      line-height: 1.2;
    }
    .login-brand p:last-child {
      line-height: 1.7;
    }
    .login-form {
      padding: clamp(2rem, 5vw, 4rem);
    }
    .login-form__eyebrow {
      color: var(--accent);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: .08em;
    }
    .login-form h2 {
      margin-bottom: .35rem;
    }
    .login-form__intro {
      margin-bottom: 1.5rem;
      color: var(--text-secondary);
    }
    .login-form__demo {
      padding: var(--space-sm);
      border-radius: var(--radius-sm);
      background: var(--soft-background);
    }
    .login-form__error {
      padding: var(--space-sm);
      border: 1px solid var(--error);
      border-radius: var(--radius-sm);
      color: var(--error);
    }
    .login-form__field {
      display: grid;
      gap: var(--space-xs);
      margin-bottom: var(--space-md);
    }
    .login-form__field input {
      width: 100%;
    }
    .login-form__validation {
      color: var(--error);
      font-size: 12px;
    }
    .login-form__submit {
      width: 100%;
      margin-top: var(--space-sm);
    }
    @media (max-width: 680px) {
      .login-card {
        grid-template-columns: 1fr;
      }
      .login-brand {
        padding: var(--space-lg);
      }
      .login-brand__eyebrow {
        margin-top: var(--space-md);
      }
    }
  `,
})
export class LoginPage {
  readonly returnUrl = input<string>();
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  protected readonly error = signal('');
  protected readonly loading = signal(false);
  protected readonly useMock = environment.useMock;
  protected readonly demoPassword = DEMO_PASSWORD;
  protected readonly destination = computed(() => safeReturnUrl(this.returnUrl()));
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
    this.currentUser.login(email, password).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl(this.destination());
      },
      error: (failure: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(failure));
      },
    });
  }
}
