import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { APP_NAVIGATION as SYSTEM_NAVIGATION } from '../../app.navigation';
import { CurrentUser } from '../session/current-user';
import { NavigationItem } from './navigation.model';

const APP_NAVIGATION: readonly NavigationItem[] = SYSTEM_NAVIGATION;

interface NavigationGroup {
  readonly title: string;
  readonly icon: string;
  readonly labels: readonly string[];
  readonly items: readonly NavigationItem[];
}

const GROUPS: readonly Omit<NavigationGroup, 'items'>[] = [
  { title: 'Acceso e Inicio', icon: 'home', labels: ['Inicio del colaborador'] },
  { title: 'Mi perfil', icon: 'profile', labels: ['Consulta de datos y contrato', 'Consulta de beneficios y saldos', 'Actualización del perfil técnico'] },
  { title: 'Mis solicitudes', icon: 'requests', labels: ['Creación y seguimiento de solicitudes', 'Carga y seguimiento de horas extras'] },
  { title: 'Calendario', icon: 'calendar', labels: ['Calendario personal de ausencias y feriados'] },
  { title: 'Comunicados', icon: 'announcements', labels: ['Lectura de comunicados'] },
];

@Component({
  selector: 'app-side-nav',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="navigation-container">
      <button class="navigation-toggle" type="button" [attr.aria-expanded]="open()" aria-controls="module-navigation" (click)="open.set(!open())">
        Secciones
        <span aria-hidden="true">☰</span>
      </button>
      <nav id="module-navigation" class="navigation" aria-label="Secciones del portal" [class.navigation--open]="open()">
        <span class="navigation__eyebrow">MENÚ PRINCIPAL</span>
        @for (group of groups(); track group.title) {
          <div class="navigation__group">
            <span class="navigation__heading">
              @switch (group.icon) {
                @case ('home') {
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></svg>
                }
                @case ('profile') {
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></svg>
                }
                @case ('requests') {
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5h6M9 10h6M9 14h6" /></svg>
                }
                @case ('calendar') {
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18" /></svg>
                }
                @case ('announcements') {
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 20a2 2 0 0 0 4 0" /></svg>
                }
                @default {
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
                }
              }
              {{ group.title }}
            </span>
            @for (item of group.items; track item.path) {
              <a class="navigation__link" [routerLink]="'/' + item.path" routerLinkActive="navigation__link--active" ariaCurrentWhenActive="page" (click)="open.set(false)">{{ item.label }}</a>
            }
          </div>
        }
      </nav>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      background: var(--primary);
      color: var(--surface);
      font-family: var(--font-family);
    }
    .navigation-container {
      padding: 26px 14px;
    }
    .navigation {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .navigation__eyebrow {
      padding: 0 12px 6px;
      color: var(--active-item);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: .11em;
    }
    .navigation__group {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .navigation__heading {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 12px;
      color: var(--surface);
      font-weight: 600;
    }
    .navigation__heading svg {
      width: 18px;
      height: 18px;
      flex: 0 0 18px;
    }
    .navigation__link {
      display: block;
      margin-left: 27px;
      padding: 7px 10px;
      border-radius: 8px;
      color: var(--active-item);
      font-size: 12px;
      text-decoration: none;
    }
    .navigation__link:hover, .navigation__link:focus-visible {
      background: var(--accent);
      color: var(--surface);
    }
    .navigation__link:focus-visible, .navigation-toggle:focus-visible {
      outline: 2px solid var(--surface);
      outline-offset: 2px;
    }
    .navigation__link--active, .navigation__link--active:hover {
      background: var(--active-item);
      color: var(--primary);
      font-weight: 600;
    }
    .navigation-toggle {
      display: none;
      width: 100%;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      border: 1px solid var(--accent);
      border-radius: 8px;
      background: var(--primary);
      color: var(--surface);
      font: 600 14px var(--font-family);
      cursor: pointer;
    }
    @media (max-width: 760px) {
      .navigation-container {
        padding: 12px 16px;
      }
      .navigation-toggle {
        display: flex;
      }
      .navigation {
        display: none;
        padding-top: 16px;
      }
      .navigation--open {
        display: flex;
      }
    }
  `,
})
export class SideNav {
  private readonly currentUser = inject(CurrentUser);
  protected readonly open = signal(false);
  protected readonly groups = computed<readonly NavigationGroup[]>(() => {
    const items = APP_NAVIGATION.filter((item) => this.currentUser.hasRole(item.roles));
    const result: NavigationGroup[] = GROUPS.map((group) => ({
      ...group,
      items: items.filter((item) => group.labels.includes(item.label)),
    })).filter((group) => group.items.length > 0);
    const groupedLabels = GROUPS.flatMap((group) => group.labels);
    const remaining = items.filter((item) => !groupedLabels.includes(item.label));
    if (remaining.length > 0) {
      result.push({ title: 'Otras secciones', icon: 'other', labels: [], items: remaining });
    }
    return result;
  });
}
