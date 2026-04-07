import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith, Subject, switchMap } from 'rxjs';
import { ClientService } from '../services/client.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="card">
      <div class="section-head">
        <div>
          <h2>Clientes</h2>
          <p>Gestiona tu cartera, filtra resultados y registra nuevos clientes.</p>
        </div>
        <div class="toolbar">
          <input
            type="search"
            placeholder="Buscar por nombre, codigo o telefono"
            [value]="query()"
            (input)="query.set(($any($event.target)).value)"
          />
          <button type="button" (click)="showForm.set(!showForm())">
            {{ showForm() ? 'Ocultar formulario' : 'Agregar nuevo cliente' }}
          </button>
        </div>
      </div>

      <form class="create-form" *ngIf="showForm()" (ngSubmit)="submitClient()">
        <input [(ngModel)]="draft.clientId" name="clientId" placeholder="Codigo del cliente" />
        <input [(ngModel)]="draft.name" name="name" placeholder="Nombre completo" />
        <input [(ngModel)]="draft.phone" name="phone" placeholder="Telefono" />
        <input [(ngModel)]="draft.email" name="email" placeholder="Correo" />
        <input [(ngModel)]="draft.address" name="address" placeholder="Direccion" />
        <select [(ngModel)]="draft.status" name="status">
          <option value="active">Activo</option>
          <option value="inactive">Inactivo</option>
        </select>
        <div class="form-actions">
          <button type="submit">Guardar cliente</button>
          <span class="feedback" *ngIf="message()">{{ message() }}</span>
        </div>
      </form>

      <div class="cards" *ngIf="filteredClients().length">
        <article class="client-card" *ngFor="let client of filteredClients()">
          <div class="card-head">
            <div>
              <strong>{{ client.name }}</strong>
              <span>{{ client.clientId }}</span>
            </div>
            <span class="badge" [class.inactive]="client.status !== 'active'">{{ client.status }}</span>
          </div>
          <div class="meta">
            <span>{{ client.phone }}</span>
            <span>{{ client.email }}</span>
            <span>{{ client.activeLoans }} prestamos activos</span>
          </div>
          <div class="metrics">
            <div>
              <label>Total prestado</label>
              <strong>{{ client.totalLoaned | currency:'USD':'symbol':'1.0-0' }}</strong>
            </div>
            <div>
              <label>Interes</label>
              <strong>{{ client.interestAccumulated | currency:'USD':'symbol':'1.0-0' }}</strong>
            </div>
          </div>
          <a [routerLink]="['/clientes', client.id]">Ver detalle</a>
        </article>
      </div>

      <div class="table-wrap" *ngIf="filteredClients().length; else empty">
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Codigo</th>
              <th>Prestado</th>
              <th>Interes</th>
              <th>Activos</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let client of filteredClients()">
              <td>
                <strong>{{ client.name }}</strong>
                <span>{{ client.email }}</span>
              </td>
              <td>{{ client.clientId }}</td>
              <td>{{ client.totalLoaned | currency:'USD':'symbol':'1.0-0' }}</td>
              <td>{{ client.interestAccumulated | currency:'USD':'symbol':'1.0-0' }}</td>
              <td>{{ client.activeLoans }}</td>
              <td>
                <span class="badge" [class.inactive]="client.status !== 'active'">{{ client.status }}</span>
              </td>
              <td><a [routerLink]="['/clientes', client.id]">Ver detalle</a></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <ng-template #empty>
      <p class="empty">No se encontraron clientes.</p>
    </ng-template>
  `,
  styles: [`
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 24px;
      padding: 22px;
      box-shadow: var(--shadow);
    }
    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 16px;
    }
    .toolbar {
      display: flex;
      gap: 12px;
      align-items: center;
    }
    .section-head p { margin: 6px 0 0; color: var(--muted); }
    input {
      min-width: 280px;
      border: 1px solid var(--border);
      background: var(--surface-alt);
      border-radius: 14px;
      padding: 12px 14px;
    }
    button, select {
      border: 1px solid var(--border);
      background: #fff;
      border-radius: 14px;
      padding: 12px 14px;
    }
    button {
      background: var(--primary);
      color: #fff;
      border: 0;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .create-form {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 20px;
      padding: 18px;
      background: var(--surface-alt);
      border-radius: 18px;
    }
    .create-form input, .create-form select { min-width: 0; width: 100%; background: #fff; }
    .form-actions {
      grid-column: 1 / -1;
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
    }
    .feedback { color: var(--success); font-weight: 600; }
    .cards {
      display: none;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    .client-card {
      border: 1px solid var(--border);
      background: var(--surface-alt);
      border-radius: 18px;
      padding: 16px;
      display: grid;
      gap: 14px;
    }
    .card-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: start;
    }
    .card-head span, .meta span, label {
      display: block;
      color: var(--muted);
      font-size: 13px;
    }
    .meta { display: grid; gap: 6px; }
    .metrics {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .table-wrap { overflow: auto; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 14px 10px; border-bottom: 1px solid var(--border); text-align: left; }
    td span { display: block; color: var(--muted); font-size: 13px; margin-top: 4px; }
    .badge {
      display: inline-block;
      padding: 6px 10px;
      border-radius: 999px;
      background: #dcfce7;
      color: #166534;
      text-transform: capitalize;
      font-size: 12px;
    }
    .badge.inactive {
      background: #e5e7eb;
      color: #374151;
    }
    a { color: var(--primary); font-weight: 600; }
    .empty { color: var(--muted); }
    @media (max-width: 860px) {
      .section-head { flex-direction: column; align-items: stretch; }
      .toolbar { flex-direction: column; align-items: stretch; }
      .create-form { grid-template-columns: 1fr; }
      input { min-width: 0; width: 100%; }
      .cards { display: grid; }
      .table-wrap { display: none; }
    }
  `]
})
export class ClientsPageComponent {
  private readonly service = inject(ClientService);
  protected readonly query = signal('');
  protected readonly showForm = signal(false);
  protected readonly message = signal('');
  private readonly reload$ = new Subject<void>();
  protected readonly draft = {
    clientId: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    status: 'active',
  };
  private readonly clients = toSignal(
    this.reload$.pipe(
      startWith(void 0),
      switchMap(() => this.service.getClients())
    ),
    { initialValue: [] }
  );

  protected readonly filteredClients = computed(() => {
    const term = this.query().trim().toLowerCase();
    if (term === '') {
      return this.clients();
    }

    return this.clients().filter((client) =>
      client.name.toLowerCase().includes(term) ||
      client.clientId.toLowerCase().includes(term) ||
      client.phone.toLowerCase().includes(term)
    );
  });

  protected submitClient(): void {
    this.message.set('');
    if (this.draft.clientId.trim() === '' || this.draft.name.trim() === '' || this.draft.phone.trim() === '') {
      this.message.set('Codigo, nombre y telefono son obligatorios.');
      return;
    }

    this.service.createClient({
      clientId: this.draft.clientId.trim(),
      name: this.draft.name.trim(),
      phone: this.draft.phone.trim(),
      email: this.draft.email.trim(),
      address: this.draft.address.trim(),
      status: this.draft.status,
    }).subscribe({
      next: () => {
        this.message.set('Cliente creado correctamente.');
        this.draft.clientId = '';
        this.draft.name = '';
        this.draft.phone = '';
        this.draft.email = '';
        this.draft.address = '';
        this.draft.status = 'active';
        this.showForm.set(false);
        this.reload$.next();
      },
      error: () => {
        this.message.set('No fue posible crear el cliente.');
      },
    });
  }
}
