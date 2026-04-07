# Especificaciones del Proyecto

## Resumen
Este proyecto adapta el diseño Figma de la interfaz SaaS Fintech Loan Management a un frontend Angular 19 y a un backend PHP existente en `backend-base`.

## Tecnologías propuestas

- Frontend:
  - Angular 19
  - TypeScript
  - CSS / Tailwind (o estilos CSS modulares)
  - Angular Router
  - HttpClient para llamadas API
- Backend:
  - PHP 8+ compatible con PSR-4
  - `backend-base` como servidor API
  - Endpoints JSON
  - Base de datos MySQL (según `backend-base/config/database.php`)
  - `.env` para configuración segura

## Arquitectura frontend

### Módulos y rutas

- `AppModule`
  - `RouterModule` con rutas:
    - `/dashboard`
    - `/clientes`
    - `/clientes/:id`
    - `/prestamos`
    - `/cheques`
    - `/` redirige a `/dashboard`

- Módulos recomendados:
  - `DashboardModule`
  - `ClientsModule`
  - `ClientDetailModule`
  - `LoansModule`
  - `ChecksModule`
  - `SharedModule` para componentes reutilizables

### Componentes principales

- `SidebarComponent`
- `HeaderComponent` (opcional para toolbar y menú móvil)
- `DashboardComponent`
- `ClientsComponent`
- `ClientDetailComponent`
- `LoansComponent`
- `ChecksComponent`
- `KpiCardComponent`
- `ChartCardComponent`
- `SearchInputComponent`
- `ClientTableComponent`
- `MobileClientCardComponent`

### Servicios frontend

- `ApiService`
  - `get<T>(url: string)`
  - `post<T>(url: string, body: any)`
- `TransactionService`
  - `getTransactions()` -> `GET /transactions`
  - `createTransaction(payload)` -> `POST /transactions`
- `ClientService`
  - `getClients()` (mock inicial o endpoint futuro)
  - `getClientById(id)`
- `LoanService`
  - `getLoans()` (mock o endpoint futuro)
- `CheckService`
  - `getChecks()` (mock o endpoint futuro)

## Back-end API

### Endpoints actuales en `backend-base`

- `GET /health`
  - Retorna estado del servidor.
- `GET /transactions`
  - Retorna lista de transacciones:
    - `id`, `type`, `title`, `amount`, `transaction_date`, `notes`, `created_at`
- `POST /transactions`
  - Crea una transacción con campos:
    - `type`, `title`, `amount`, `transaction_date`, `notes`

### Extensiones recomendadas

- `GET /clients`
  - Devuelve la lista de clientes y resumen de préstamos.
- `GET /clients/{id}`
  - Devuelve detalle de cliente, préstamos y pagos.
- `GET /loans`
  - Devuelve lista de préstamos y estado.
- `GET /checks`
  - Devuelve lista de cheques por vencimiento.

> Nota: para la primera versión, los datos de `Clientes`, `Préstamos` y `Cheques` pueden ser mock locales en Angular mientras se amplía el backend.

## Modelo de datos sugerido

### Transaction

- `id: number`
- `type: string` (e.g. `expense`, `loan`, `payment`)
- `title: string`
- `amount: number`
- `transaction_date: string`
- `notes: string|null`
- `created_at: string`

### Client

- `id: string`
- `name: string`
- `clientId: string`
- `phone: string`
- `email: string`
- `address: string`
- `totalLoaned: number`
- `interestAccumulated: number`
- `activeLoans: number`
- `status: string`

### Loan

- `id: string`
- `amount: number`
- `dailyInterest: number`
- `accumulatedInterest: number`
- `daysElapsed: number`
- `startDate: string`
- `status: string`

### Payment

- `id: string`
- `date: string`
- `amount: number`
- `type: string`
- `loanId: string`

## Diseño UI / UX

### Lineamientos de estilo

- Paleta basada en el diseño Figma: azul dominante, verdes para métricas positivas, grises suaves para fondos y tarjetas blancas.
- Tipografía clara y jerarquizada.
- Elevaciones suaves en tarjetas con bordes redondeados.
- Botones call-to-action en azul y controles secundarios en gris.

### Responsividad

- En desktop el layout debe ser de sidebar fijo + contenido principal.
- En móvil, el sidebar se oculta y se accede con un botón hamburguesa.
- Las tablas se reemplazan por tarjetas de cliente en móviles.

## Integración y despliegue

- Frontend debe consumir el backend a través de URL base configurada en `environment.ts`.
- Uso de CORS o proxy para desarrollo entre `localhost:4200` y el servidor PHP.
- El backend `backend-base` se debe desplegar como API separada; `frontend` como app Angular.
