import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { FirebaseError } from 'firebase/app';
import { errorMessage } from '../http/api-error';
import { CurrentUser } from './current-user';

const PASSWORD_MIN_LENGTH = 10;

function changeError(error: unknown): string {
  if (!(error instanceof FirebaseError)) return errorMessage(error);
  if (error.code === 'auth/requires-recent-login') return 'Por seguridad, cierra sesión, vuelve a ingresar y cambia la contraseña.';
  if (error.code === 'auth/weak-password' || error.code === 'auth/password-does-not-meet-requirements') return 'La contraseña es demasiado débil. Elige otra.';
  return 'No pudimos cambiar la contraseña. Intenta nuevamente.';
}

/**
 * Primer ingreso con la contraseña temporal que entrega RR.HH.: hasta cambiarla, el back responde 403 a todo el portal,
 * así que la app muestra solo esta pantalla.
 */
@Component({
  selector: 'app-password-change-page',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="password-page">
      <section class="password-card" aria-labelledby="password-title">
        <h1 id="password-title">Cambia tu contraseña</h1>
        <p>Ingresaste con una contraseña temporal. Para usar el portal, elige una propia.</p>
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <label for="new-password">Contraseña nueva</label>
          <input id="new-password" type="password" formControlName="password" autocomplete="new-password" required
            [attr.aria-invalid]="submitted() && form.controls.password.invalid" />
          <small>Al menos ${PASSWORD_MIN_LENGTH} caracteres.</small>
          <label for="repeat-password">Repite la contraseña</label>
          <input id="repeat-password" type="password" formControlName="repeat" autocomplete="new-password" required
            [attr.aria-invalid]="submitted() && mismatch()" />
          @if (error(); as message) {
            <p class="password-card__error" role="alert">{{ message }}</p>
          }
          <button class="button" type="submit" [disabled]="loading()">{{ loading() ? 'Guardando…' : 'Cambiar contraseña' }}</button>
          <button class="button button--secondary" type="button" [disabled]="loading()" (click)="logout()">Cerrar sesión</button>
        </form>
      </section>
    </main>
  `,
  styles: `
    .password-page { display: grid; place-items: center; min-height: 100dvh; padding: 24px; }
    .password-card { width: 100%; max-width: 420px; padding: 32px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); }
    h1 { margin-top: 0; font-size: 22px; }
    form { display: grid; gap: 10px; }
    small { color: var(--color-text-muted); }
    .password-card__error { margin: 0; color: var(--color-danger); }
  `,
})
export class PasswordChangePage {
  private readonly currentUser = inject(CurrentUser);
  private readonly router = inject(Router);
  protected readonly loading = signal(false);
  protected readonly submitted = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = inject(NonNullableFormBuilder).group({
    password: ['', [Validators.required, Validators.minLength(PASSWORD_MIN_LENGTH)]],
    repeat: ['', Validators.required],
  });

  protected mismatch(): boolean {
    const { password, repeat } = this.form.getRawValue();
    return password !== repeat;
  }

  protected submit(): void {
    if (this.loading()) return;
    this.submitted.set(true);
    this.error.set(null);
    if (this.form.controls.password.invalid) {
      this.error.set(`La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`);
      return;
    }
    if (this.mismatch()) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }
    this.loading.set(true);
    this.currentUser.changePassword(this.form.controls.password.value).subscribe({
      error: (error: unknown) => {
        this.error.set(changeError(error));
        this.loading.set(false);
      },
    });
  }

  protected logout(): void {
    this.currentUser.logout().subscribe(() => void this.router.navigate(['/login']));
  }
}
