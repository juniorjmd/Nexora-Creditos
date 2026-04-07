# Criterios de Aceptación

## Objetivo
Convertir el diseño Figma entregado en un frontend Angular 19 integrado con un backend PHP (`backend-base`) para una solución SaaS de gestión de préstamos.

## Alcance mínimo funcional

1. **Navegación principal**
   - La aplicación Angular debe mostrar un `sidebar` con enlaces a: `Dashboard`, `Clientes`, `Detalle de Cliente`, `Préstamos`, `Cheques`.
   - El menú debe poder contraerse o expandirse en móvil mediante un botón de menú.

2. **Dashboard**
   - Mostrar tarjetas KPI con: Capital en la Calle, Interés Generado Hoy, Interés Acumulado y Cheques con Vencimiento Hoy.
   - Mostrar gráficos de crecimiento de capital y de interés diario basados en datos de ejemplo.
   - Incluir selector de rango de fecha y botón `Exportar Reporte`.

3. **Clientes**
   - Mostrar lista de clientes en formato tabla responsiva para desktop.
   - Mostrar tarjetas de cliente en vista móvil.
   - Incluir barra de búsqueda por nombre, ID de cliente y teléfono.
   - Incluir botón `Agregar Nuevo Cliente`.
   - La acción `Ver Detalles` debe navegar a la vista `Detalle de Cliente`.

4. **Detalle de Cliente**
   - Mostrar información de contacto del cliente.
   - Mostrar métricas de: Total Prestado, Interés Acumulado, Préstamos Activos.
   - Mostrar listado de préstamos activos y un historial de pagos.
   - Incluir botón `Volver a Clientes`.

5. **Préstamos**
   - Mostrar una vista estructurada de préstamos con métricas de resumen y filtros básicos.
   - Usar el diseño del tablero para dejar la vista consistente con el estilo Figma.

6. **Cheques**
   - Mostrar una vista de `cheques` con tarjetas o tablas de vencimiento según el diseño.
   - Incluir estados básicos de cheques (vencido, próximo a vencer, pagado).

7. **Integración Backend / API**
   - Consumir al menos el endpoint `GET /transactions` del backend PHP.
   - Enviar nuevas transacciones con `POST /transactions` desde la interfaz (donde aplique).
   - El backend debe responder JSON con las estructuras esperadas.

8. **Responsive / Mobile**
   - La aplicación debe adaptarse a pantallas móviles, tablet y desktop.
   - En móvil, el sidebar debe colapsar y mostrar un menú hamburguesa.

9. **Calidad de la aplicación**
   - No debe haber errores de compilación en Angular 19.
   - No debe haber errores de PHP en el backend al correr el servidor.
   - La experiencia debe respetar la paleta y estructura del diseño Figma.

## Criterios de aceptación específicos

- [ ] El `Dashboard` se visualiza con el mismo esquema de bloques, tarjetas y gráficos principales.
- [ ] El listado de `Clientes` funciona y filtra por texto.
- [ ] El `Detalle de Cliente` muestra datos completos y su historial.
- [ ] Se puede navegar entre vistas sin recargar la página.
- [ ] El backend PHP responde correctamente a los endpoints `GET /transactions` y `POST /transactions`.
- [ ] El proyecto Angular compila y sirve correctamente bajo `ng serve`.
- [ ] El backend PHP funciona con la base `backend-base` y permite solicitudes CORS desde Angular en desarrollo.
- [ ] Se definen y documentan los componentes, servicios y rutas necesarias para la implementación.
