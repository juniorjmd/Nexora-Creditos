import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Check } from '../models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CheckService {
  private readonly api = inject(ApiService);

  getChecks(): Observable<Check[]> {
    return this.api.get<Check[]>('/checks');
  }
}
