import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { APP_TITLE } from '../../app.navigation';
import { ApiProblemError, errorMessage } from '../http/api-error';
import { CurrentUser, DEMO_PASSWORD } from './current-user';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="access-page">
      <header class="access-page__heading">
        <span class="access-page__eyebrow">PORTAL DEL COLABORADOR</span>
        <h1>Acceso al portal</h1>
        <p>Ingresa con el correo electrónico y la contraseña asociados a tu cuenta.</p>
      </header>

      <div class="access-card">
        <section class="access-card__intro" aria-labelledby="access-intro-title">
          <div class="access-card__intro-top">
            <span class="access-card__icon" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
              </svg>
            </span>
            <div class="access-card__intro-copy">
              <h2 id="access-intro-title">Tu información laboral, en un solo lugar</h2>
              <p>El acceso está disponible para colaboradores de empresas que tienen habilitado el módulo del portal.</p>
            </div>
          </div>
          <div class="access-card__company-note">
            <span class="access-card__company-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 21h18M5 21V6l7-3 7 3v15M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4" />
              </svg>
            </span>
            <span><small>Empresa vinculada</small><strong>Tu empresa se identifica al ingresar</strong></span>
          </div>
        </section>

        <section class="access-card__form-section" aria-labelledby="access-form-title">
          <div class="access-card__form-heading">
            <h2 id="access-form-title">Ingresa a tu cuenta</h2>
            <p>Usa tus credenciales de colaborador para continuar.</p>
          </div>
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="access-field">
              <label for="access-email">Correo electrónico</label>
              <input id="access-email" type="email" formControlName="email" autocomplete="username" required
                [attr.aria-invalid]="showError('email')"
                [attr.aria-describedby]="showError('email') ? 'access-email-error' : null" />
              @if (showError('email')) {
                <span id="access-email-error" class="access-field__error">{{ form.controls.email.hasError('required') ? 'Ingresa tu correo electrónico' : 'Ingresa un correo electrónico válido' }}</span>
              }
            </div>
            <div class="access-field">
              <label for="access-password">Contraseña</label>
              <input id="access-password" type="password" formControlName="password" autocomplete="current-password" required
                placeholder="Ingresa tu contraseña" [attr.aria-invalid]="showError('password')"
                [attr.aria-describedby]="showError('password') ? 'access-password-error' : null" />
              @if (showError('password')) {
                <span id="access-password-error" class="access-field__error">Ingresa tu contraseña</span>
              }
            </div>
            @if (error(); as message) {
              <p class="access-card__error" role="alert">{{ message }}</p>
            }
            <button class="access-card__submit" type="submit" [disabled]="loading()">
              {{ loading() ? 'Ingresando…' : 'Ingresar al portal' }}
              @if (!loading()) {
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              }
            </button>
          </form>
          <div class="access-card__notice">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" />
            </svg>
            <span>Tu cuenta está vinculada a tu legajo. Al ingresar, solo podrás consultar tu propia información.</span>
          </div>
          @if (demo) {
            <p class="access-card__demo">Modo demostración: usa cualquier correo electrónico y la contraseña <strong>{{ demoPassword }}</strong>.</p>
          }
        </section>
      </div>
      <footer class="access-page__footer">{{ title }} · Portal del colaborador</footer>
    </main>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100dvh;
      background: var(--background);
      color: var(--text-primary);
    }
    .access-page {
      width: 100%;
      min-height: 100dvh;
      padding: 36px 40px;
    }
    .access-page__heading {
      display: grid;
      gap: 5px;
      margin-bottom: 24px;
    }
    .access-page__eyebrow {
      color: var(--accent);
      font-size: 12px;
      font-weight: 600;
    }
    .access-page__heading h1 {
      margin: 0;
      font-size: 26px;
      font-weight: 650;
      letter-spacing: -0.025em;
    }
    .access-page__heading p {
      margin: 0;
      color: var(--text-secondary);
    }
    .access-card {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
      min-height: 454px;
      overflow: hidden;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-card);
    }
    .access-card__intro {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 32px;
      padding: 40px 32px;
      background: var(--soft-background);
    }
    .access-card__intro-top {
      display: grid;
      justify-items: start;
      gap: 24px;
    }
    .access-card__icon {
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      border-radius: var(--radius-lg);
      background: var(--brand-gradient);
      color: var(--surface);
    }
    .access-card__intro-copy {
      display: grid;
      gap: 12px;
    }
    .access-card__intro-copy h2 {
      margin: 0;
      color: var(--primary);
      font-size: 20px;
      line-height: 1.3;
    }
    .access-card__intro-copy p {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.6;
    }
    .access-card__company-note {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
    }
    .access-card__company-icon {
      display: grid;
      flex: 0 0 38px;
      place-items: center;
      height: 38px;
      border-radius: var(--radius-sm);
      background: var(--active-item);
      color: var(--primary);
    }
    .access-card__company-note > span:last-child {
      display: grid;
      gap: 2px;
    }
    .access-card__company-note small {
      color: var(--text-secondary);
      font-size: 12px;
    }
    .access-card__company-note strong {
      font-size: 14px;
    }
    .access-card__form-section {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 24px;
      padding: 40px;
    }
    .access-card__form-heading h2 {
      margin: 0;
      font-size: 20px;
    }
    .access-card__form-heading p {
      margin: 6px 0 0;
      color: var(--text-secondary);
      font-size: 13px;
    }
    form {
      display: grid;
      gap: 20px;
    }
    .access-field {
      display: grid;
      gap: 8px;
    }
    .access-field label {
      font-size: 13px;
    }
    .access-field input {
      width: 100%;
      min-height: 44px;
    }
    .access-field__error {
      color: var(--error);
      font-size: 12px;
    }
    .access-card__error {
      margin: 0;
      padding: 12px 14px;
      border: 1px solid var(--error);
      border-radius: var(--radius-sm);
      color: var(--error);
    }
    .access-card__submit {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      min-height: 44px;
      padding: 11px 18px;
      border: 0;
      border-radius: var(--radius-sm);
      background: var(--primary);
      color: var(--surface);
      font-weight: 600;
      cursor: pointer;
    }
    .access-card__submit:hover {
      background: var(--accent);
    }
    .access-card__submit:disabled {
      opacity: 0.6;
      cursor: wait;
    }
    .access-card__notice {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 12px 14px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--background);
      color: var(--text-secondary);
      font-size: 12px;
    }
    .access-card__notice svg {
      flex: 0 0 17px;
      margin-top: 1px;
      color: var(--accent);
    }
    .access-card__demo {
      margin: 0;
      color: var(--text-secondary);
      font-size: 12px;
    }
    .access-page__footer {
      margin-top: 24px;
      color: var(--text-secondary);
      font-size: 12px;
    }
    @media (max-width: 760px) {
      .access-page {
        padding: 24px 20px;
      }
      .access-card {
        grid-template-columns: 1fr;
      }
      .access-card__intro, .access-card__form-section {
        padding: 24px;
      }
    }
  `,
})
export class LoginPage {
  readonly returnUrl = input<string>();

  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  protected readonly title = APP_TITLE;
  protected readonly demo = environment.useMock;
  protected readonly demoPassword = DEMO_PASSWORD;
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly submitted = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected showError(field: 'email' | 'password'): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || this.submitted());
  }

  protected submit(): void {
    if (this.loading()) return;
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    this.currentUser.login(email.trim(), password).subscribe({
      next: () => void this.router.navigateByUrl(this.safeReturnUrl()),
      error: (error: unknown) => {
        this.error.set(this.loginError(error));
        this.loading.set(false);
      },
    });
  }

  private loginError(error: unknown): string {
    if (error instanceof ApiProblemError) {
      if (error.status === 401) return 'El correo o la contraseña no son correctos';
      if (error.status === 403) return errorMessage(error);
    }
    return 'No pudimos ingresar al portal. Intenta nuevamente más tarde';
  }

  private safeReturnUrl(): string {
    const target = this.returnUrl();
    return target?.startsWith('/') && !target.startsWith('//') ? target : '/home';
  }
}
