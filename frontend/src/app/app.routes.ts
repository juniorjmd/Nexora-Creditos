import { Routes } from '@angular/router';
import { ChecksPageComponent } from './pages/checks-page.component';
import { ClientDetailPageComponent } from './pages/client-detail-page.component';
import { ClientsPageComponent } from './pages/clients-page.component';
import { DashboardPageComponent } from './pages/dashboard-page.component';
import { LoansPageComponent } from './pages/loans-page.component';
import { NotFoundPageComponent } from './pages/not-found-page.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardPageComponent },
  { path: 'clientes', component: ClientsPageComponent },
  { path: 'clientes/:id', component: ClientDetailPageComponent },
  { path: 'prestamos', component: LoansPageComponent },
  { path: 'cheques', component: ChecksPageComponent },
  { path: '**', component: NotFoundPageComponent },
];
