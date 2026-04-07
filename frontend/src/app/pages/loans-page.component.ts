import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LoanService } from '../services/loan.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="summary">
      <article class="card metric">
        <span>Capital total</span>
        <strong>{{ totalCapital() | currency:'USD':'symbol':'1.0-0' }}</strong>
      </article>
      <article class="card metric">
        <span>Prestamos activos</span>
        <strong>{{ activeCount() }}</strong>
      </article>
      <article class="card metric">
        <span>Interes acumulado</span>
        <strong>{{ totalInterest() | currency:'USD':'symbol':'1.0-0' }}</strong>
      </article>
    </section>

    <section class="card">
      <div class="section-head">
        <div>
          <h2>Prestamos</h2>
          <p class="muted">Vista operativa con resumen y filtros basicos.</p>
        </div>
        <div class="filters">
          <input
            type="search"
            placeholder="Buscar por cliente o codigo"
            [value]="query()"
            (input)="query.set(($any($event.target)).value)"
          />
          <select [value]="status()" (change)="status.set(($any($event.target)).value)">
            <option value="all">Todos</option>
            <option value="active">Activos</option>
            <option value="extended">Extendidos</option>
            <option value="overdue">Vencidos</option>
            <option value="paid">Pagados</option>
          </select>
        </div>
      </div>

      <div class="stack" *ngIf="filteredLoans().length; else empty">
        <div class="loan" *ngFor="let loan of filteredLoans()">
          <div>
            <div class="topline">
              <strong>{{ loan.loanId }}</strong>
              <span class="badge" [class.warn]="loan.status === 'overdue'">{{ loan.status }}</span>
            </div>
            <span>{{ loan.clientName }} · {{ loan.clientId }}</span>
          </div>
          <div>
            <b>{{ loan.capital | currency:'USD':'symbol':'1.0-0' }}</b>
            <span>{{ loan.daysElapsed }} dias · interes {{ loan.accumulatedInterest | currency:'USD':'symbol':'1.0-0' }}</span>
            <small>Vence {{ loan.dueDate | date:'mediumDate' }}</small>
          </div>
        </div>
      </div>
    </section>

    <ng-template #empty>
      <p class="muted">No hay prestamos disponibles.</p>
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
    .loan {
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
    .loan span, .loan small { display: block; color: var(--muted); margin-top: 4px; }
    .badge {
      padding: 6px 10px;
      border-radius: 999px;
      background: #dcfce7;
      color: #166534;
      font-size: 12px;
      text-transform: capitalize;
    }
    .badge.warn {
      background: #fee2e2;
      color: #991b1b;
    }
    .muted { color: var(--muted); }
    h2 { margin: 0 0 8px; }
    @media (max-width: 760px) {
      .summary { grid-template-columns: 1fr; }
      .section-head, .filters { flex-direction: column; align-items: stretch; }
      .loan { flex-direction: column; }
    }
  `]
})
export class LoansPageComponent {
  private readonly service = inject(LoanService);
  protected readonly loans = toSignal(this.service.getLoans(), { initialValue: [] });
  protected readonly query = signal('');
  protected readonly status = signal('all');

  protected readonly filteredLoans = computed(() => {
    const term = this.query().trim().toLowerCase();
    return this.loans().filter((loan) => {
      const matchStatus = this.status() === 'all' || loan.status === this.status();
      const matchTerm = term === '' ||
        loan.loanId.toLowerCase().includes(term) ||
        loan.clientName.toLowerCase().includes(term) ||
        loan.clientId.toLowerCase().includes(term);
      return matchStatus && matchTerm;
    });
  });

  protected readonly totalCapital = computed(() =>
    this.filteredLoans().reduce((sum, item) => sum + item.capital, 0)
  );

  protected readonly totalInterest = computed(() =>
    this.filteredLoans().reduce((sum, item) => sum + item.accumulatedInterest, 0)
  );

  protected readonly activeCount = computed(() =>
    this.filteredLoans().filter((item) => item.status === 'active').length
  );
}
