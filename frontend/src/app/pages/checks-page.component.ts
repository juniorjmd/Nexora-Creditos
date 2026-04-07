import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CheckService } from '../services/check.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="summary">
      <article class="card metric">
        <span>Pendientes</span>
        <strong>{{ pendingCount() }}</strong>
      </article>
      <article class="card metric">
        <span>Vencidos</span>
        <strong>{{ overdueCount() }}</strong>
      </article>
      <article class="card metric">
        <span>Monto en seguimiento</span>
        <strong>{{ monitoredAmount() | currency:'USD':'symbol':'1.0-0' }}</strong>
      </article>
    </section>

    <section class="card">
      <div class="section-head">
        <div>
          <h2>Cheques</h2>
          <p class="muted">Seguimiento de vencimientos con filtros y alertas basicas.</p>
        </div>
        <div class="filters">
          <input
            type="search"
            placeholder="Buscar por cliente, banco o numero"
            [value]="query()"
            (input)="query.set(($any($event.target)).value)"
          />
          <select [value]="status()" (change)="status.set(($any($event.target)).value)">
            <option value="all">Todos</option>
            <option value="pending">Pendientes</option>
            <option value="overdue">Vencidos</option>
            <option value="extended">Extendidos</option>
            <option value="cleared">Pagados</option>
          </select>
        </div>
      </div>

      <div class="stack" *ngIf="filteredChecks().length; else empty">
        <div class="check" *ngFor="let check of filteredChecks()">
          <div>
            <div class="topline">
              <strong>#{{ check.checkNumber }}</strong>
              <span class="badge" [class.warn]="check.status === 'overdue'" [class.cool]="check.status === 'cleared'">
                {{ check.status }}
              </span>
            </div>
            <span>{{ check.bank }} · {{ check.clientName }}</span>
          </div>
          <div>
            <b>{{ check.amount | currency:'USD':'symbol':'1.0-0' }}</b>
            <span>Interes {{ check.interest | currency:'USD':'symbol':'1.0-0' }} · {{ check.dueDate | date:'mediumDate' }}</span>
            <small>Prestamo {{ check.loanId }}</small>
          </div>
        </div>
      </div>
    </section>

    <ng-template #empty>
      <p class="muted">No hay cheques disponibles.</p>
    </ng-template>
  `,
  styles: [`
    .summary {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
      margin-bottom: 18px;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 24px;
      padding: 22px;
      box-shadow: var(--shadow);
    }
    .metric span { display: block; color: var(--muted); margin-bottom: 8px; }
    .metric strong { font-size: 28px; }
    .section-head {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 16px;
    }
    .filters {
      display: flex;
      gap: 12px;
      align-items: center;
    }
    input, select {
      border: 1px solid var(--border);
      background: var(--surface-alt);
      border-radius: 14px;
      padding: 12px 14px;
    }
    .stack { display: grid; gap: 12px; margin-top: 18px; }
    .check {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding: 16px;
      border-radius: 16px;
      background: var(--surface-alt);
    }
    .topline {
      display: flex;
      gap: 12px;
      align-items: center;
      justify-content: space-between;
    }
    .check span, .check small { display: block; color: var(--muted); margin-top: 4px; }
    .badge {
      padding: 6px 10px;
      border-radius: 999px;
      background: #fef3c7;
      color: #92400e;
      font-size: 12px;
      text-transform: capitalize;
    }
    .badge.warn {
      background: #fee2e2;
      color: #991b1b;
    }
    .badge.cool {
      background: #dbeafe;
      color: #1d4ed8;
    }
    .muted { color: var(--muted); }
    h2 { margin: 0 0 8px; }
    @media (max-width: 760px) {
      .summary { grid-template-columns: 1fr; }
      .section-head, .filters { flex-direction: column; align-items: stretch; }
      .check { flex-direction: column; }
    }
  `]
})
export class ChecksPageComponent {
  private readonly service = inject(CheckService);
  protected readonly checks = toSignal(this.service.getChecks(), { initialValue: [] });
  protected readonly query = signal('');
  protected readonly status = signal('all');

  protected readonly filteredChecks = computed(() => {
    const term = this.query().trim().toLowerCase();
    return this.checks().filter((check) => {
      const matchStatus = this.status() === 'all' || check.status === this.status();
      const matchTerm = term === '' ||
        check.checkNumber.toLowerCase().includes(term) ||
        check.bank.toLowerCase().includes(term) ||
        check.clientName.toLowerCase().includes(term);
      return matchStatus && matchTerm;
    });
  });

  protected readonly pendingCount = computed(() =>
    this.filteredChecks().filter((item) => item.status === 'pending').length
  );

  protected readonly overdueCount = computed(() =>
    this.filteredChecks().filter((item) => item.status === 'overdue').length
  );

  protected readonly monitoredAmount = computed(() =>
    this.filteredChecks().reduce((sum, item) => sum + item.amount, 0)
  );
}
