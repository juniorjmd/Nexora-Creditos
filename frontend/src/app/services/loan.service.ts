import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Loan } from '../models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class LoanService {
  private readonly api = inject(ApiService);

  getLoans(): Observable<Loan[]> {
    return this.api.get<Loan[]>('/loans');
  }
}
