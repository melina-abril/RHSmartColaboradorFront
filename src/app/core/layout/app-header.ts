import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { APP_ROLES, APP_TITLE } from '../../app.navigation';
import { CurrentUser } from '../session/current-user';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="site-header">
      <div class="site-header__inner">
        <div class="site-header__brand" [attr.aria-label]="title">
          <span class="site-header__mark" aria-hidden="true">
            <svg width="27" height="27" viewBox="0 0 27 27" fill="none">
              <path d="M5 5h7v7H5zM15 5h7v7h-7zM5 15h7v7H5z" fill="currentColor" opacity=".95" />
              <path d="M15 15h7v7h-7z" fill="currentColor" opacity=".55" />
            </svg>
          </span>
          <span class="site-header__brand-text"><strong>RH smart</strong><small>Portal del colaborador</small></span>
        </div>
        @if (currentUser.user(); as user) {
          <div class="site-header__actions">
            <div class="site-header__identity">
              <span class="site-header__avatar" aria-hidden="true">{{ initials(user.name) }}</span>
              <span class="site-header__user"><strong>{{ user.name }}</strong>
                @if (currentUser.roleLabel(); as roleLabel) { <small>{{ roleLabel }}</small> }
              </span>
            </div>
            @if (canSwitchRole) {
              <label class="site-header__role">
                <span>Ver como</span>
                <select [value]="user.role ?? ''" (change)="changeRole($event)">
                  @for (role of roles; track role.value) { <option [value]="role.value">{{ role.label }}</option> }
                </select>
              </label>
            }
            <button class="site-header__logout" type="button" (click)="logout()" [disabled]="leaving()">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 16l4-4-4-4M19 12H9" />
              </svg>
              Cerrar sesión
            </button>
          </div>
          @if (logoutError()) { <p class="site-header__error" role="alert">{{ logoutError() }}</p> }
        }
      </div>
    </header>
  `,
  styles: `
    .site-header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .site-header__inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px 24px;
      min-height: 80px;
      padding: 16px 28px;
    }
    .site-header__brand, .site-header__actions, .site-header__identity {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
    .site-header__mark {
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      border-radius: var(--radius-md);
      background: var(--brand-gradient);
      color: var(--surface);
    }
    .site-header__brand-text, .site-header__user {
      display: grid;
      line-height: 1.35;
    }
    .site-header__brand-text strong {
      font-size: 17px;
      letter-spacing: -0.025em;
    }
    .site-header__brand-text small, .site-header__user small {
      color: var(--text-secondary);
      font-size: 12px;
    }
    .site-header__actions {
      gap: 18px;
      flex-wrap: wrap;
    }
    .site-header__avatar {
      display: grid;
      place-items: center;
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: var(--active-item);
      color: var(--primary);
      font-size: 12px;
      font-weight: 700;
    }
    .site-header__user strong {
      font-weight: 600;
    }
    .site-header__role {
      display: grid;
      gap: 2px;
      font-size: 12px;
    }
    .site-header__logout {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 40px;
      padding: 9px 16px;
      border: 0;
      border-radius: var(--radius-sm);
      background: var(--primary);
      color: var(--surface);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      flex-shrink: 0;
    }
    .site-header__logout:hover {
      background: var(--accent);
    }
    .site-header__logout:disabled {
      opacity: .6;
      cursor: not-allowed;
    }
    .site-header__error {
      flex-basis: 100%;
      margin: 0;
      color: var(--error);
    }
    @media (max-width: 760px) {
      .site-header__inner {
        padding: 16px 20px;
      }
    }
  `,
})
export class AppHeader {
  protected readonly currentUser = inject(CurrentUser);
  protected readonly title = APP_TITLE;
  protected readonly roles = APP_ROLES;
  protected readonly canSwitchRole = environment.useMock && APP_ROLES.length > 1;
  protected readonly leaving = signal(false);
  protected readonly logoutError = signal('');
  private readonly router = inject(Router);

  protected initials(name: string): string {
    return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('');
  }

  protected changeRole(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    this.currentUser.setRole(target.value);
    void this.router.navigateByUrl('/');
  }

  protected logout(): void {
    this.logoutError.set('');
    this.leaving.set(true);
    this.currentUser.logout().subscribe({
      next: () => {
        this.leaving.set(false);
        void this.router.navigateByUrl('/login');
      },
      error: () => {
        this.leaving.set(false);
        this.logoutError.set('No pudimos cerrar sesión. Intenta nuevamente.');
      },
    });
  }
}
