import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="wrap">
      <article class="card">
        <p class="eyebrow">404</p>
        <h2>Ruta no encontrada</h2>
        <p class="copy">
          La vista que intentaste abrir no existe o fue movida. Puedes volver al dashboard
          o continuar con la operacion desde clientes.
        </p>
        <div class="actions">
          <a routerLink="/dashboard">Ir al dashboard</a>
          <a routerLink="/clientes" class="secondary">Ver clientes</a>
        </div>
      </article>
    </section>
  `,
  styles: [`
    .wrap {
      min-height: 55vh;
      display: grid;
      place-items: center;
    }
    .card {
      width: min(560px, 100%);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 28px;
      padding: 28px;
      box-shadow: var(--shadow);
    }
    .eyebrow {
      margin: 0 0 8px;
      color: var(--primary);
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      font-size: 12px;
    }
    h2 { margin: 0 0 10px; }
    .copy {
      color: var(--muted);
      line-height: 1.7;
      margin: 0 0 20px;
    }
    .actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    a {
      padding: 12px 16px;
      border-radius: 14px;
      background: var(--primary);
      color: #fff;
      font-weight: 600;
    }
    a.secondary {
      background: var(--surface-alt);
      color: var(--text);
    }
  `]
})
export class NotFoundPageComponent {}
