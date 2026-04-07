import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <button class="menu-toggle" type="button" (click)="sidebarOpen.set(!sidebarOpen())">
        Menu
      </button>

      <div
        class="backdrop"
        *ngIf="sidebarOpen()"
        (click)="sidebarOpen.set(false)"
      ></div>

      <aside class="sidebar" [class.open]="sidebarOpen()">
        <div class="brand">
          <div class="brand-mark">N</div>
          <div>
            <strong>Nexora</strong>
            <span>Creditos</span>
          </div>
        </div>

        <nav class="nav">
          <a routerLink="/dashboard" routerLinkActive="active" (click)="sidebarOpen.set(false)">Dashboard</a>
          <a routerLink="/clientes" routerLinkActive="active" (click)="sidebarOpen.set(false)">Clientes</a>
          <a routerLink="/prestamos" routerLinkActive="active" (click)="sidebarOpen.set(false)">Prestamos</a>
          <a routerLink="/cheques" routerLinkActive="active" (click)="sidebarOpen.set(false)">Cheques</a>
        </nav>
      </aside>

      <main class="content">
        <header class="topbar">
          <div>
            <p class="eyebrow">SaaS de gestion financiera</p>
            <h1>Nexora Creditos</h1>
          </div>
          <div class="status">
            <span class="dot"></span>
            <span>Backend local conectado</span>
          </div>
        </header>

        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styleUrl: './app.component.css'
})
export class AppComponent {
  protected readonly sidebarOpen = signal(false);
}
