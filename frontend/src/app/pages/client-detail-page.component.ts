import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { ClientService } from '../services/client.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a routerLink="/clientes" class="back-link">Volver a clientes</a>

    <ng-container *ngIf="client(); else loading">
      <section class="hero">
        <div>
          <p class="eyebrow">{{ client()!.clientId }}</p>
          <h2>{{ client()!.name }}</h2>
          <p class="muted">{{ client()!.phone }} · {{ client()!.email }}</p>
          <p class="muted">{{ client()!.address }}</p>
        </div>
        <span class="badge" [class.inactive]="client()!.status !== 'active'">{{ client()!.status }}</span>
      </section>

      <section class="grid three">
        <article class="card stat">
          <span>Total prestado</span>
          <strong>{{ client()!.totalLoaned | currency:'USD':'symbol':'1.0-0' }}</strong>
        </article>
        <article class="card stat">
          <span>Interes acumulado</span>
          <strong>{{ client()!.interestAccumulated | currency:'USD':'symbol':'1.0-0' }}</strong>
        </article>
        <article class="card stat">
          <span>Prestamos activos</span>
          <strong>{{ client()!.activeLoans }}</strong>
        </article>
      </section>

      <section class="grid two">
        <article class="card">
          <div class="section-head">
            <h3>Prestamos activos</h3>
            <span class="pill">{{ client()!.loans.length }} registros</span>
          </div>
          <div class="stack">
            <div class="item" *ngFor="let loan of client()!.loans">
              <div class="row">
                <strong>{{ loan.loanId }}</strong>
                <span class="badge" [class.inactive]="loan.status === 'paid'">{{ loan.status }}</span>
              </div>
              <span>{{ loan.amount | currency:'USD':'symbol':'1.0-0' }} · {{ loan.daysElapsed }} dias corridos</span>
              <small>Interes diario {{ loan.dailyInterest | currency:'USD':'symbol':'1.0-0' }} · vence {{ loan.dueDate | date:'mediumDate' }}</small>
            </div>
          </div>
        </article>

        <article class="card">
          <div class="section-head">
            <h3>Historial de pagos</h3>
            <span class="pill">{{ client()!.payments.length }} movimientos</span>
          </div>
          <div class="stack">
            <div class="item" *ngFor="let payment of client()!.payments">
              <div class="row">
                <strong>{{ payment.loanId }}</strong>
                <span class="type">{{ payment.type }}</span>
              </div>
              <span>{{ payment.amount | currency:'USD':'symbol':'1.0-0' }} · {{ payment.date | date:'mediumDate' }}</span>
            </div>
          </div>
        </article>
      </section>
    </ng-container>

    <ng-template #loading>
      <p class="muted">Cargando detalle del cliente...</p>
    </ng-template>
  `,
  styles: [`
    .back-link { display: inline-block; margin-bottom: 14px; color: var(--primary); font-weight: 600; }
    .hero {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: start;
      margin-bottom: 20px;
    }
    .eyebrow, .muted { color: var(--muted); }
    .eyebrow { text-transform: uppercase; letter-spacing: 0.12em; font-size: 12px; }
    h2, h3 { margin: 0 0 10px; }
    .grid { display: grid; gap: 18px; }
    .three { grid-template-columns: repeat(3, minmax(0, 1fr)); margin-bottom: 18px; }
    .two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 24px;
      padding: 22px;
      box-shadow: var(--shadow);
    }
    .stat span { display: block; color: var(--muted); margin-bottom: 8px; }
    .stat strong { font-size: 28px; }
    .section-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
      margin-bottom: 14px;
    }
    .pill, .type {
      padding: 6px 10px;
      border-radius: 999px;
      background: var(--surface-alt);
      color: var(--muted);
      font-size: 12px;
      text-transform: capitalize;
    }
    .stack { display: grid; gap: 12px; }
    .item { padding: 14px; border-radius: 16px; background: var(--surface-alt); }
    .row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
    }
    .item span, .item small { display: block; color: var(--muted); margin-top: 4px; }
    .badge {
      display: inline-block;
      padding: 8px 12px;
      border-radius: 999px;
      background: #dcfce7;
      color: #166534;
      text-transform: capitalize;
    }
    .badge.inactive { background: #e5e7eb; color: #374151; }
    @media (max-width: 900px) {
      .three, .two { grid-template-columns: 1fr; }
      .hero { flex-direction: column; }
    }
  `]
})
export class ClientDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(ClientService);

  protected readonly client = toSignal(
    this.route.paramMap.pipe(
      map((params) => params.get('id') ?? ''),
      switchMap((id) => this.service.getClientById(id))
    ),
    { initialValue: null }
  );
}
