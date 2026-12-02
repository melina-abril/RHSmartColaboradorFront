import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Página provisional de la estructura, hasta que se incorpore la pantalla de inicio. */
@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="card" aria-labelledby="welcome-title">
    <h1 id="welcome-title">Bienvenido a Colaborador</h1>
    <p>Las secciones del portal aparecerán aquí cuando estén disponibles.</p>
  </section>`,
  styles: `
    h1 { margin-top: 0; }
    p { margin-bottom: 0; color: var(--color-text-muted); }
  `,
})
export class HomePage {}
