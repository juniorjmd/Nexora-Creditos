import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith, Subject, switchMap } from 'rxjs';
import { DashboardService } from '../services/dashboard.service';
import { TransactionService } from '../services/transaction.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="toolbar card">
      <div>
        <h2>Dashboard operativo</h2>
        <p class="copy">Resumen financiero con datos del backend y acciones de prueba sobre la base local.</p>
      </div>
      <div class="toolbar-actions">
        <label>
          <span>Desde</span>
          <input type="date" [(ngModel)]="dateFrom" />
        </label>
        <label>
          <span>Hasta</span>
          <input type="date" [(ngModel)]="dateTo" />
        </label>
        <button type="button" class="secondary" (click)="exportReport()">Exportar reporte</button>
      </div>
    </section>

    <section class="grid four">
      <article class="card kpi" *ngFor="let item of kpis()">
        <span>{{ item.label }}</span>
        <strong>{{ item.value }}</strong>
      </article>
    </section>

    <section class="grid two">
      <article class="card">
        <div class="section-head">
          <h2>Crecimiento de capital</h2>
          <span class="tag">Ultimos {{ summary().capitalGrowth.length }} cortes</span>
        </div>
        <div class="chart" *ngIf="capitalBars().length; else noCapital">
          <div class="bar-group" *ngFor="let item of capitalBars()">
            <div class="bar">
              <div class="fill" [style.height.%]="item.height"></div>
            </div>
            <span>{{ item.label }}</span>
          </div>
        </div>
      </article>

      <article class="card">
        <div class="section-head">
          <h2>Interes diario</h2>
          <span class="tag">Serie acumulada</span>
        </div>
        <div class="chart" *ngIf="interestBars().length; else noInterest">
          <div class="bar-group green" *ngFor="let item of interestBars()">
            <div class="bar">
              <div class="fill" [style.height.%]="item.height"></div>
            </div>
            <span>{{ item.label }}</span>
          </div>
        </div>
      </article>
    </section>

    <section class="grid two">
      <article class="card">
        <div class="section-head">
          <h2>Registrar transaccion</h2>
          <span class="tag">POST /transactions</span>
        </div>
        <form class="form" (ngSubmit)="submitTransaction()">
          <select [(ngModel)]="transactionForm.type" name="type">
            <option value="payment">Pago</option>
            <option value="loan">Prestamo</option>
            <option value="interest">Interes</option>
            <option value="expense">Gasto</option>
            <option value="check">Cheque</option>
          </select>
          <input [(ngModel)]="transactionForm.title" name="title" placeholder="Titulo de la transaccion" />
          <input [(ngModel)]="transactionForm.amount" name="amount" type="number" min="0" step="0.01" placeholder="Monto" />
          <input [(ngModel)]="transactionForm.transaction_date" name="transaction_date" type="date" />
          <textarea [(ngModel)]="transactionForm.notes" name="notes" rows="3" placeholder="Notas opcionales"></textarea>
          <div class="form-actions">
            <button type="submit">Guardar movimiento</button>
            <span class="feedback" *ngIf="message()">{{ message() }}</span>
          </div>
        </form>
      </article>

      <article class="card">
        <div class="section-head">
          <h2>Ultimos movimientos</h2>
          <span class="tag">{{ summary().recentTransactions.length }} registros</span>
        </div>
        <div class="list" *ngIf="summary().recentTransactions.length; else empty">
          <div class="row" *ngFor="let item of summary().recentTransactions">
            <div>
              <strong>{{ item.title }}</strong>
              <span>{{ item.type }} · {{ item.transaction_date | date:'mediumDate' }}</span>
            </div>
            <b>{{ item.amount | currency:'USD':'symbol':'1.0-0' }}</b>
          </div>
        </div>
      </article>
    </section>

    <ng-template #empty>
      <p class="empty">No hay transacciones disponibles.</p>
    </ng-template>

    <ng-template #noCapital>
      <p class="empty">No hay serie de capital disponible.</p>
    </ng-template>

    <ng-template #noInterest>
      <p class="empty">No hay serie de interes disponible.</p>
    </ng-template>

    <ng-template #noAlert>
      <p class="empty">No hay alertas de cheques vencidos en este momento.</p>
    </ng-template>
  `,
  styles: [`
    .grid { display: grid; gap: 18px; }
    .four { grid-template-columns: repeat(4, minmax(0, 1fr)); margin-bottom: 20px; }
    .two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 24px;
      padding: 22px;
      box-shadow: var(--shadow);
    }
    .toolbar {
      display: flex;
      justify-content: space-between;
      gap: 18px;
      align-items: end;
      margin-bottom: 20px;
    }
    .toolbar-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      align-items: end;
    }
    .toolbar label { display: grid; gap: 8px; color: var(--muted); font-size: 13px; }
    .kpi span { display: block; color: var(--muted); margin-bottom: 10px; }
    .kpi strong { font-size: 32px; }
    .kpi:nth-child(4n) { background: linear-gradient(135deg, #fff6e8 0%, #ffffff 100%); }
    .list { display: grid; gap: 12px; }
    .row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding: 14px 0;
      border-bottom: 1px solid var(--border);
    }
    .row:last-child { border-bottom: none; padding-bottom: 0; }
    .row span { display: block; color: var(--muted); font-size: 13px; margin-top: 4px; }
    .section-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
      margin-bottom: 18px;
    }
    .tag {
      padding: 7px 10px;
      border-radius: 999px;
      background: var(--surface-alt);
      color: var(--muted);
      font-size: 12px;
    }
    .chart {
      height: 240px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(42px, 1fr));
      gap: 12px;
      align-items: end;
    }
    .bar-group {
      display: grid;
      gap: 8px;
      justify-items: center;
    }
    .bar {
      width: 100%;
      height: 190px;
      border-radius: 18px;
      background: linear-gradient(180deg, #edf2fb 0%, #dbe7fb 100%);
      display: flex;
      align-items: end;
      overflow: hidden;
    }
    .fill {
      width: 100%;
      border-radius: 18px;
      background: linear-gradient(180deg, #93c5fd 0%, #2563eb 100%);
    }
    .green .fill {
      background: linear-gradient(180deg, #86efac 0%, #16a34a 100%);
    }
    .chart span {
      font-size: 12px;
      color: var(--muted);
    }
    .form {
      display: grid;
      gap: 12px;
    }
    input, select, textarea, button {
      border-radius: 14px;
      border: 1px solid var(--border);
      padding: 12px 14px;
      background: #fff;
    }
    button {
      background: var(--primary);
      color: #fff;
      border: 0;
      font-weight: 600;
      cursor: pointer;
    }
    .secondary {
      background: #fff;
      color: var(--text);
      border: 1px solid var(--border);
    }
    .form-actions {
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
    }
    .feedback {
      color: var(--success);
      font-weight: 600;
    }
    .copy, .empty { color: var(--muted); line-height: 1.6; }
    h2 { margin: 0 0 18px; }
    @media (max-width: 1100px) {
      .four, .two { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 720px) {
      .four, .two { grid-template-columns: 1fr; }
      .toolbar { flex-direction: column; align-items: stretch; }
      .toolbar-actions { align-items: stretch; }
    }
  `]
})
export class DashboardPageComponent {
  private readonly dashboardService = inject(DashboardService);
  private readonly transactionService = inject(TransactionService);
  private readonly reload$ = new Subject<void>();

  protected dateFrom = '2026-02-01';
  protected dateTo = '2026-02-29';
  protected readonly message = signal('');
  protected readonly transactionForm = {
    type: 'payment',
    title: '',
    amount: 0,
    transaction_date: '2026-02-26',
    notes: '',
  };

  protected readonly summary = toSignal(this.reload$.pipe(
    startWith(void 0),
    switchMap(() => this.dashboardService.getSummary())
  ), {
    initialValue: {
      kpis: {
        capitalOnStreet: 0,
        todayInterest: 0,
        accumulatedInterest: 0,
        checksDueToday: 0,
        overdueChecks: 0,
      },
      capitalGrowth: [],
      dailyInterest: [],
      recentTransactions: [],
    }
  });

  protected readonly kpis = computed(() => [
    {
      label: 'Capital en la calle',
      value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(this.summary().kpis.capitalOnStreet),
    },
    {
      label: 'Interes generado hoy',
      value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(this.summary().kpis.todayInterest),
    },
    {
      label: 'Interes acumulado',
      value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(this.summary().kpis.accumulatedInterest),
    },
    {
      label: 'Cheques con vencimiento hoy',
      value: String(this.summary().kpis.checksDueToday),
    },
  ]);

  protected readonly capitalBars = computed(() => {
    const series = this.summary().capitalGrowth;
    const max = Math.max(...series.map((item) => item.value), 1);
    return series.map((item) => ({
      label: new Date(item.date).toLocaleDateString('es-CO', { month: 'short', day: 'numeric' }),
      height: Math.round((item.value / max) * 100),
    }));
  });

  protected readonly interestBars = computed(() => {
    const series = this.summary().dailyInterest;
    const max = Math.max(...series.map((item) => item.interest), 1);
    return series.map((item) => ({
      label: new Date(item.date).toLocaleDateString('es-CO', { month: 'short', day: 'numeric' }),
      height: Math.round((item.interest / max) * 100),
    }));
  });

  protected submitTransaction(): void {
    this.message.set('');
    if (this.transactionForm.title.trim() === '' || Number(this.transactionForm.amount) <= 0 || this.transactionForm.transaction_date.trim() === '') {
      this.message.set('Completa titulo, monto y fecha antes de guardar.');
      return;
    }

    this.transactionService.createTransaction({
      type: this.transactionForm.type,
      title: this.transactionForm.title.trim(),
      amount: Number(this.transactionForm.amount),
      transaction_date: this.transactionForm.transaction_date,
      notes: this.transactionForm.notes.trim() || null,
    }).subscribe({
      next: () => {
        this.message.set('Transaccion registrada correctamente.');
        this.transactionForm.title = '';
        this.transactionForm.amount = 0;
        this.transactionForm.notes = '';
        this.reload$.next();
      },
      error: () => {
        this.message.set('No fue posible registrar la transaccion.');
      },
    });
  }

  protected exportReport(): void {
    const lines = [
      `Rango,${this.dateFrom},${this.dateTo}`,
      `Capital en calle,${this.summary().kpis.capitalOnStreet}`,
      `Interes hoy,${this.summary().kpis.todayInterest}`,
      `Interes acumulado,${this.summary().kpis.accumulatedInterest}`,
      `Cheques vencidos,${this.summary().kpis.overdueChecks}`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nexora-dashboard-${this.dateFrom}-${this.dateTo}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
