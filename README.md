# Nexora-Creditos

Nexora Creditos es una plataforma SaaS para la gestion de prestamos, intereses, cartera y cheques, con frontend Angular y backend PHP sobre MariaDB local.

## Estructura

- `frontend/`: aplicacion Angular publicada en `dist/frontend/browser`
- `backend/`: API PHP y generador de esquema SQL
- `docs/`: especificaciones, implementacion y criterios de aceptacion

## Base de datos local

La base usada por el proyecto es `nexora_creditos` en MariaDB local de WAMP.

Para recrear el esquema:

```powershell
php backend\scripts\apply_schema.php
```

## Frontend

Compilar produccion:

```powershell
cd frontend
npm run build
```

La salida queda en `frontend/dist/frontend/browser` y contiene `.htaccess` para que Apache deje a Angular manejar las rutas.

## Backend

El backend usa `backend/.env` para la conexion local.

Endpoints principales:

- `GET /api/health`
- `GET /api/dashboard/summary`
- `GET /api/clients`
- `POST /api/clients`
- `GET /api/clients/{id}`
- `GET /api/loans`
- `GET /api/checks`
- `GET /api/transactions`
- `POST /api/transactions`

## Flujo de trabajo

Cada nuevo cambio debe acompañarse con PR e incluir los tres archivos de `docs/`:

- `docs/criterios-de-aceptacion.md`
- `docs/especificaciones.md`
- `docs/implementacion.md`
