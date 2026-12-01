import { ChangeDetectionStrategy, Component } from '@angular/core';
import { APP_TITLE } from '../../app.navigation';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="site-footer">
      <span>{{ title }} · Soporte: <a href="mailto:soporte@techforb.com">soporte@techforb.com</a></span>
      <span>Versión 1.0.0</span>
    </footer>
  `,
  styles: `
    .site-footer {
      display: flex;
      min-height: 56px;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px 16px;
      padding: 14px 28px;
      border-top: 1px solid var(--border);
      background: var(--surface);
      color: var(--text-secondary);
      font: 12px var(--font-family);
    }
    .site-footer a {
      color: var(--primary);
      font-weight: 600;
      text-decoration: none;
    }
    .site-footer a:hover {
      text-decoration: underline;
    }
    .site-footer a:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    @media (max-width: 600px) {
      .site-footer {
        padding: 14px 16px;
      }
    }
  `,
})
export class AppFooter {
  protected readonly title = APP_TITLE;
}
