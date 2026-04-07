import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Client, ClientCreatePayload, ClientDetail } from '../models';

@Injectable({ providedIn: 'root' })
export class ClientService {
  private readonly api = inject(ApiService);

  getClients(): Observable<Client[]> {
    return this.api.get<Client[]>('/clients');
  }

  getClientById(id: string): Observable<ClientDetail> {
    return this.api.get<ClientDetail>(`/clients/${id}`);
  }

  createClient(payload: ClientCreatePayload): Observable<Client> {
    return this.api.post<Client>('/clients', payload);
  }
}
