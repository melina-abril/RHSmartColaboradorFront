import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { errorMessage } from '../http/api-error';
import { CurrentUser, DEMO_PASSWORD } from './current-user';

function safeReturnUrl(value: string | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || value.startsWith('/login')) {
    return '/home';
  }
  return value;
}

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="login-page">
      <section class="login-intro" aria-label="Portal del colaborador">
        <span class="login-intro__brand">RH smart</span>
        <h1>Tu información laboral, en un solo lugar</h1>
        <p>Consulta tus beneficios, solicitudes y novedades de Recursos Humanos.</p>
      </section>
      <section class="login-card" aria-labelledby="login-title">
        <span class="login-card__eyebrow">PORTAL DEL COLABORADOR</span>
        <h2 id="login-title">Iniciar sesión</h2>
        <p>Ingresa con el correo y la contraseña de tu cuenta.</p>
        @if (error()) { <p class="login-card__error" role="alert">{{ error() }}</p> }
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="form-field">
            <label for="login-email">Correo electrónico</label>
            <input id="login-email" type="email" formControlName="email" autocomplete="username" [attr.aria-invalid]="showError('email')" aria-describedby="login-email-error" />
            @if (showError('email')) { <span id="login-email-error" class="form-field__error">Ingresa un correo válido.</span> }
          </div>
          <div class="form-field">
            <label for="login-password">Contraseña</label>
            <input id="login-password" type="password" formControlName="password" autocomplete="current-password" [attr.aria-invalid]="showError('password')" aria-describedby="login-password-error" />
            @if (showError('password')) { <span id="login-password-error" class="form-field__error">Ingresa tu contraseña.</span> }
          </div>
          <button class="btn-primary login-card__submit" type="submit" [disabled]="loading()">{{ loading() ? 'Ingresando…' : 'Ingresar' }}</button>
        </form>
        @if (useMock) { <p class="login-card__demo">Modo demostración: puedes usar cualquier correo y la contraseña <strong>{{ demoPassword }}</strong>.</p> }
      </section>
    </main>
  `,
  styles: `
    :host {
      display: block;
      flex: 1 1 auto;
    }
    .login-page {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(320px, 480px);
      min-height: 100dvh;
      background: var(--background);
    }
    .login-intro {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: clamp(2rem, 6vw, 6rem);
      background: var(--brand-gradient);
      color: var(--surface);
    }
    .login-intro__brand {
      font-size: 1.5rem;
      font-weight: 700;
    }
    .login-intro h1 {
      max-width: 34rem;
      margin: 3rem 0 1rem;
      color: inherit;
      font-size: clamp(2rem, 4vw, 3.25rem);
    }
    .login-intro p {
      max-width: 32rem;
      font-size: 1.1rem;
    }
    .login-card {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: clamp(2rem, 5vw, 4rem);
      background: var(--surface);
    }
    .login-card__eyebrow {
      color: var(--accent);
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.08em;
    }
    .login-card h2 {
      margin: 0.75rem 0 0;
    }
    .login-card p {
      color: var(--text-secondary);
    }
    .login-card form {
      display: grid;
      gap: 1.25rem;
      margin-top: 1.5rem;
    }
    .login-card input {
      width: 100%;
    }
    .login-card__submit {
      margin-top: 0.5rem;
    }
    .login-card__error {
      padding: 0.75rem;
      border: 1px solid var(--error);
      border-radius: var(--radius-sm);
      color: var(--error) !important;
      background: var(--soft-background);
    }
    .login-card__demo {
      margin-top: 2rem;
      padding: 1rem;
      border-radius: var(--radius-sm);
      background: var(--soft-background);
    }
    @media (max-width: 760px) {
      .login-page {
        grid-template-columns: minmax(0, 1fr);
      }
      .login-intro {
        padding: 2rem;
      }
      .login-intro h1 {
        margin-top: 1.5rem;
      }
      .login-card {
        padding: 2rem;
      }
    }
  `,
})
export class LoginPage {
  readonly returnUrl = input<string>();
  protected readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(NonNullableFormBuilder);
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
        void this.router.navigateByUrl(safeReturnUrl(this.returnUrl()));
      },
      error: (cause: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(cause));
      },
    });
  }
}
