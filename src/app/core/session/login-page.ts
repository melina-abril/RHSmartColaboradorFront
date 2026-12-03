import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { errorMessage } from '../http/api-error';
import { CurrentUser, DEMO_PASSWORD } from './current-user';

function safeReturnUrl(value: string | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/';
  return value;
}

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
          <p>Portal del colaborador</p>
          <h1 id="login-title">Tu información laboral, en un solo lugar</h1>
          <p>Consulta tu perfil, beneficios y solicitudes de forma segura.</p>
        </div>
        <div class="login-form-panel">
          <h2>Iniciar sesión</h2>
          <p>Ingresa con tu correo y contraseña.</p>
          @if (error()) {
            <div class="login-error" role="alert">{{ error() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="form-field">
              <label for="login-email">Correo electrónico</label>
              <input id="login-email" type="email" autocomplete="username" formControlName="email" [attr.aria-invalid]="showError('email')" [attr.aria-describedby]="showError('email') ? 'login-email-error' : null" />
              @if (showError('email')) {
                <span id="login-email-error" class="form-field__error">Ingresa un correo válido.</span>
              }
            </div>
            <div class="form-field">
              <label for="login-password">Contraseña</label>
              <input id="login-password" type="password" autocomplete="current-password" formControlName="password" [attr.aria-invalid]="showError('password')" [attr.aria-describedby]="showError('password') ? 'login-password-error' : null" />
              @if (showError('password')) {
                <span id="login-password-error" class="form-field__error">Ingresa tu contraseña.</span>
              }
            </div>
            <button class="button login-submit" type="submit" [disabled]="loading()">{{ loading() ? 'Ingresando…' : 'Ingresar' }}</button>
          </form>
          @if (useMock) {
            <p class="login-demo">Modo demostración: usa cualquier correo y la contraseña <strong>{{ demoPassword }}</strong>.</p>
          }
        </div>
      </section>
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; }
    .login-page { display: grid; min-height: 100dvh; place-items: center; padding: var(--space-lg); background: var(--background); }
    .login-card { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); width: min(900px, 100%); overflow: hidden; border: 1px solid var(--border); border-radius: var(--radius-lg); background: var(--surface); box-shadow: var(--shadow-card); }
    .login-brand { display: flex; flex-direction: column; justify-content: center; padding: clamp(2rem, 5vw, 4rem); background: var(--brand-gradient); color: var(--surface); }
    .login-brand h1 { margin: 2rem 0 0.5rem; color: var(--surface); font-size: clamp(1.6rem, 3vw, 2.2rem); }
    .login-brand p { margin: 0 0 0.5rem; }
    .login-brand__mark { display: grid; place-items: center; width: 48px; height: 48px; border: 1px solid currentColor; border-radius: var(--radius-md); font-weight: 700; }
    .login-brand__name { margin-top: 1.5rem !important; font-size: 1.4rem; font-weight: 700; }
    .login-form-panel { display: flex; flex-direction: column; justify-content: center; padding: clamp(2rem, 5vw, 4rem); }
    .login-form-panel h2 { margin: 0; }
    .login-form-panel > p { color: var(--text-secondary); }
    form { display: grid; gap: var(--space-lg); margin-top: var(--space-md); }
    .login-submit { width: 100%; min-height: 44px; }
    .login-error { padding: var(--space-md); border-radius: var(--radius-sm); background: var(--soft-background); color: var(--error); }
    .login-demo { margin-top: var(--space-lg); font-size: 0.875rem; }
    @media (max-width: 680px) { .login-card { grid-template-columns: 1fr; } .login-brand { padding: var(--space-lg); } .login-brand h1 { margin-top: var(--space-md); } }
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
