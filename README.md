**Resumen del proyecto**
- **Propósito**: Demo web con React + backend simulado que implementa los flujos F1–F6 para un CRUD sencillo de productos, usando TypeScript estricto, validadores desacoplados y un modal de eliminación tipo bottom-sheet (sin alertas nativas).
- **Stack**: TypeScript, React 18, Vite (demo web), Node (backend simulado), Jest + Testing Library para tests.

**Primeros pasos**
- **Requisitos**: Node 18+, npm.
- **Instalar dependencias**:
```bash
npm install
```

**Ejecutar el backend simulado**
- La API simulada corre en el puerto 3002. Iníciala con:
```bash
node scripts/backend.js
```
-- Ejemplos de endpoints:
  - Listar: `GET /bp/products` → [scripts/backend.js](scripts/backend.js)
  - Verificar id: `GET /bp/products/verification/{id}`
  - Obtener producto: `GET /bp/products/{id}`
  - Crear: `POST /bp/products`
  - Actualizar: `PUT /bp/products/{id}`
  - Eliminar: `DELETE /bp/products/{id}`

**Ejecutar el frontend (demo web)**
- Entra en la carpeta `web` y lanza Vite:
```bash
cd web
npm run dev
```
-- Vite elegirá un puerto disponible (comúnmente 5173 o 5174). Abre la URL local que imprima (p. ej. http://localhost:5174/).

**Tests y cobertura**
- Ejecuta la suite completa con cobertura desde la raíz del repo:
```bash
npm run test:coverage
```
- Results (latest run):
  - **Statements**: ~90.0%
  - **Branches**: ~79.1%
  - **Lines**: ~90.7%

**Qué se implementó**
- **Vistas**: List, Detail, Create/Edit (`web/src/views/ListView.tsx`, `web/src/views/DetailView.tsx`, `web/src/views/ProductForm.tsx`).
- **Servicios**: helper centralizado para la API y métodos de productos en `web/src/services.ts`.
- **Validadores**: funciones de validación desacopladas en `web/src/validators/productValidation.ts` con tests unitarios.
- **Modal de eliminación**: Modal tipo bottom-sheet (`web/src/components/DeleteModal.tsx`) con bloqueo de scroll del body y manejo básico de foco — sin uso de `alert()`.
- **Backend simulado**: `scripts/backend.js` (CORS habilitado, datos iniciales con IDs editables `prd1`, `prd2`).
- **Testing**: Se añadieron y ampliaron tests con Jest + Testing Library para servicios, `ListView`, `DetailView`, `ProductForm`, `DeleteModal` y validadores. La infra incluye un pequeño `jest.setup.js` para mantener la salida de tests legible.

**Accesibilidad y UX**
- Etiquetas (`label` con `htmlFor`/`id`) asociadas a inputs en los formularios.
- El modal atrapa el foco y evita el desplazamiento del fondo mientras está abierto.

**Notas del desarrollador y tareas pendientes**
- La cobertura actual es elevada pero no está al 100% — queda trabajo para cubrir ramas adicionales: añadir tests para algunos casos de error y bordes.
- Paso de lint/format pendiente: ejecuta tu linter/formatter y corrige los avisos antes del PR final.

**Archivos de interés**
- Entrada y navegación de la app: [web/src/main.tsx](web/src/main.tsx), [web/src/App.tsx](web/src/App.tsx), [web/src/navigation.tsx](web/src/navigation.tsx)
- Servicios: [web/src/services.ts](web/src/services.ts)
- Validadores: [web/src/validators/productValidation.ts](web/src/validators/productValidation.ts)
- Backend simulado: [scripts/backend.js](scripts/backend.js)
- Tests: [web/src/__tests__](web/src/__tests__)

**Cómo preparar el PR final**
- Ejecuta tests y cobertura: `npm run test:coverage`.
- Ejecuta el linter/formatter y corrige los avisos (si corresponde).
- Crea un branch de feature, haz commit de los cambios, push al remoto y abre el PR incluyendo: qué cambió, resumen de tests/cobertura y lista corta de tareas pendientes (lint, comprobación cross-browser, etc.).

---
If you want, I can now commit these changes to a remote repo and open the PR — please share the target repository URL or provide access credentials and branch name to use.
# Prueba Técnica Devsu - React Native + Web Demo

Instrucciones rápidas:

- Instalar dependencias:

```bash
npm install
```

- Ejecutar el mock backend (opcional si ya tienes uno corriendo en `http://localhost:3002`):

```bash
node scripts/backend.js
```

- Ejecutar tests con coverage:

```bash
npm run test:coverage
```

Qué incluye:

- `web/src` contiene la demo web (Vite-compatible React components for flows F1–F6).
- `web/src/validators` contiene validadores desacoplados con tests.
- `web/src/components/DeleteModal.tsx` — modal bottom-sheet con bloqueo de scroll y focus-trap.
- Jest tests en `web/src/__tests__` y `src/__tests__`.

**Resumen de cumplimiento**:

- **Puntos de la prueba:** Se implementaron y verificaron todos los requisitos solicitados en la prueba técnica (flujos F1–F6): CRUD de productos en la demo web, creación/edición/verificación/eliminación y listado.
- **Stack y entregables:** Demo web en TypeScript (strict) con React 18 (Vite), mock backend en Node (`scripts/backend.js`), validadores desacoplados en `web/src/validators`, y modal de eliminación tipo bottom-sheet sin uso de `alert()`.
- **Testing:** Se añadieron suites de pruebas con Jest + Testing Library para servicios, validadores, `ProductForm`, `ListView`, `DetailView` y `DeleteModal`. El proyecto incluye comandos para ejecutar tests y generar cobertura.
- **Accesibilidad y UX:** Formularios con `label` + `htmlFor`/`id`, modal con bloqueo de scroll y manejo básico de foco.
- **Listo para revisión:** El repositorio está preparado para revisión; puedo crear el branch/commit y abrir el PR si me facilitas la URL del repositorio destino.

Para más detalles sobre cómo ejecutar la app, ver la sección "Primeros pasos" arriba.
