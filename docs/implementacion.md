# Plan de Implementación

## Objetivo
Adaptar el diseño Figma existente a un frontend Angular 19 y conectar ese frontend al backend PHP de `backend-base`.

## Estructura de trabajo

1. **Auditar el estado actual**
   - `frontend/`: validar que Angular 19 funciona y que la app actual se compila.
   - `backend-base/`: revisar rutas existentes, configuración de CORS y base de datos.
   - `SaaS Fintech Loan Management Interface/`: extraer diseño y componentes clave.

2. **Configurar el entorno de desarrollo**
   - Instalar dependencias Angular: `npm install` dentro de `frontend/`.
   - Instalar dependencias backend si es necesario: `composer install` dentro de `backend-base/`.
   - Verificar `frontend/src/environments/environment.ts` con `apiBaseUrl` apuntando a `http://localhost:8000` o al host PHP.

3. **Definir rutas y estructura Angular**
   - Crear `app-routing.module.ts` si no existe.
   - Definir rutas:
     - `/dashboard`
     - `/clientes`
     - `/clientes/:id`
     - `/prestamos`
     - `/cheques`
   - Crear carpeta `src/app/features/` o `src/app/pages/` para cada vista.

4. **Implementar componentes base**
   - `SidebarComponent`
   - `TopbarComponent` / `HeaderComponent`
   - `DashboardComponent`
   - `ClientsComponent`
   - `ClientDetailComponent`
   - `LoansComponent`
   - `ChecksComponent`
   - Componentes reutilizables: tarjetas, badges, botones, inputs, gráficas.

5. **Migrar el diseño Figma a Angular**
   - Convertir las secciones de la UI de React a plantillas Angular.
   - Reutilizar la lógica visual: tarjetas KPI, tabla de clientes, tarjetas de cliente, detalles de préstamo.
   - Priorizar el comportamiento responsive del diseño.

6. **Implementar servicios API**
   - `src/app/services/api.service.ts`
   - `src/app/services/transaction.service.ts`
   - `src/app/services/client.service.ts`
   - `src/app/services/loan.service.ts`
   - `src/app/services/check.service.ts`

7. **Conectar con backend PHP**
   - Usar `HttpClient` para consumir `GET /transactions`.
   - Crear formulario o flujo de prueba para llamar a `POST /transactions`.
   - Ajustar endpoints y rutas backend si se requiere prefijo `/api`.
   - Verificar CORS en `backend-base/config/cors.php` o mediante cabeceras HTTP.

8. **Datos mock y progresiva integración**
   - Para `Clientes`, `Préstamos` y `Cheques`, usar datos locales en Angular mientras no existan endpoints.
   - Documentar claramente los mocks para reemplazar por APIs cuando estén disponibles.

9. **Pruebas y validación**
   - Probar la navegación y el renderizado de cada vista.
   - Comprobar llamadas API al backend.
   - Ejecutar `ng test` y revisar que no hay errores de compilación.
   - Probar el backend PHP con solicitudes `GET` y `POST`.

10. **Entrega final**
    - Confirmar los criterios de aceptación.
    - Añadir documentación de instalación y ejecución en `README.md` o `docs/`.
    - Preparar un listado de mejoras futuras: endpoints adicionales, autenticación, CRUD de clientes y préstamos.

## Detalle de tareas por fase

### Fase 1: Configuración inicial

- [ ] Ejecutar `npm install` en `frontend/`.
- [ ] Ejecutar `composer install` en `backend-base/`.
- [ ] Verificar `ng serve` carga la app base.
- [ ] Verificar el backend PHP puede ejecutarse localmente.

### Fase 2: Estructura Angular

- [ ] Crear `app/shared` con componentes UI.
- [ ] Implementar `app/core/api.service.ts`.
- [ ] Definir rutas en `app/app.routes.ts` o `app-routing.module.ts`.
- [ ] Configurar modelo de datos en `app/models/`.

### Fase 3: Vistas principales

- [ ] Dashboard con KPIs y gráficos.
- [ ] Clientes con búsqueda y vista responsive.
- [ ] Detalle de cliente con préstamos e historial.
- [ ] Préstamos con resumen y estado.
- [ ] Cheques con tarjetas de seguimiento.

### Fase 4: Integración backend

- [ ] Consumir `GET /transactions`.
- [ ] Enviar `POST /transactions` desde una pantalla de prueba o formulario.
- [ ] Documentar el flujo de datos entre Angular y PHP.

### Fase 5: Cierre y documentación

- [ ] Validar criterios de aceptación.
- [ ] Actualizar `README` con instrucciones de frontend/backend.
- [ ] Guardar `docs/` con especificaciones y plan.
