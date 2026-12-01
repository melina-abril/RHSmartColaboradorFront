import { Component } from '@angular/core';

@Component({
  selector: 'app-home-page',
  standalone: true,
  template: `
    <main class="home">
      <h1>Bienvenido a Colaborador</h1>
      <p>Tu espacio de trabajo estará disponible aquí.</p>
    </main>
  `,
  styles: [`
    .home {
      padding: var(--space-lg);
      color: var(--color-text);
    }

    .home h1 {
      margin: 0 0 var(--space-sm);
      font-size: 1.5rem;
    }

    .home p {
      margin: 0;
      color: var(--color-text-muted);
    }
  `]
})
export class HomePage {}
