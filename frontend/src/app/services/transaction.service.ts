import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Transaction, TransactionCreatePayload } from '../models';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly api = inject(ApiService);

  getTransactions(): Observable<Transaction[]> {
    return this.api.get<Transaction[]>('/transactions');
  }

  createTransaction(payload: TransactionCreatePayload): Observable<Transaction> {
    return this.api.post<Transaction>('/transactions', payload);
  }
}
