import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { APP_NAVIGATION, APP_TITLE } from './app.navigation';
import { AppHeader } from './core/layout/app-header';
import { SideNav } from './core/layout/side-nav';
import { CurrentUser } from './core/session/current-user';
import { PasswordChangePage } from './core/session/password-change-page';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AppHeader, SideNav, PasswordChangePage],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly currentUser = inject(CurrentUser);
  protected readonly title = APP_TITLE;
  protected readonly activeSection = signal<string | null>(null);
  private readonly router = inject(Router);
  private readonly currentPath = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects.split(/[?#]/, 1)[0] ?? '/'),
      startWith(this.router.url.split(/[?#]/, 1)[0] ?? '/'),
    ),
    { initialValue: '/' },
  );
  protected readonly sectionTitle = computed(() => {
    const path = this.currentPath();
    const item = APP_NAVIGATION.find((entry) => path === `/${entry.path}` || path.startsWith(`/${entry.path}/`));
    return item?.label ?? APP_NAVIGATION[0]?.label ?? this.title;
  });

  constructor() {
    inject(Title).setTitle(APP_TITLE);
  }

  protected scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.activeSection.set(id);
  }
}
