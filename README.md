# Prueba Técnica Devsu — Demo Web (React + Backend simulado)

Resumen
-------
Demo web que implementa los flujos F1–F6 para un CRUD sencillo de productos. Proyecto en TypeScript (strict) con frontend en React 18 (Vite) y un backend simulado en Node. Incluye validadores desacoplados, tests con Jest + Testing Library y un modal de eliminación tipo bottom-sheet (sin alertas nativas).

Tabla de contenido
------------------
- [Resumen](#resumen)
- [Uso rápido](#uso-rápido)
- [Backend simulado](#backend-simulado)
  - [Ejecutar](#ejecutar)
  - [Endpoints principales](#endpoints-principales)
  - [Documentación Swagger](#documentación-swagger)
- [Frontend (demo web)](#frontend-demo-web)
  - [Ejecutar](#ejecutar-1)
- [Tests y cobertura](#tests-y-cobertura)
- [Qué revisar / criterios para la evaluación](#qué-revisar--criterios-para-la-evaluación)
- [Implementación (archivos clave)](#implementación-archivos-clave)
- [Accesibilidad y UX](#accesibilidad-y-ux)
- [Notas técnicas breves](#notas-técnicas-breves)

Uso rápido
----------
1. Instalar dependencias (desde la raíz):
   ```bash
   npm install
   ```
2. Levantar backend simulado:
   ```bash
   node scripts/backend.js
   ```
   Backend por defecto: http://localhost:3002
3. Levantar frontend (desde `/web`):
   ```bash
   cd web
   npm run dev
   ```
   Vite imprimirá la URL local (p. ej. http://localhost:5173).

Backend simulado
----------------
El servidor de pruebas está en `scripts/backend.js`. Es una API ligera con CORS habilitado y datos iniciales (por ejemplo `prd1`, `prd2`) para facilitar la evaluación.

Ejecutar
```bash
node scripts/backend.js
```
Por defecto corre en: http://localhost:3002

Endpoints principales
- Listar productos: GET  /bp/products
- Verificar ID:       GET  /bp/products/verification/{id}
- Obtener producto:   GET  /bp/products/{id}
- Crear producto:     POST /bp/products
- Actualizar:         PUT  /bp/products/{id}
- Eliminar:           DELETE /bp/products/{id)

Documentación Swagger
---------------------
El backend incluye documentación Swagger disponible cuando el servidor está en ejecución. Suele servirse en `/api-docs` o `/docs` — revisa la consola del servidor al arrancarlo para la URL exacta. Swagger describe los endpoints y los modelos de request/response para pruebas manuales.

Frontend (demo web)
-------------------
La demo web está en la carpeta `web` y usa Vite + React 18. Interfaz para los flujos F1–F6 (listar, ver detalle, crear/editar, verificar id, eliminar).

Ejecutar
```bash
cd web
npm run dev
```
Abrir la URL que muestre Vite (por ejemplo `http://localhost:5173`).

Tests y cobertura
-----------------
Ejecutar la suite con cobertura desde la raíz:
```bash
npm run test:coverage
```
Resultados de la última ejecución:
- Statements: ~90.0%
- Branches:   ~79.1%
- Lines:      ~90.7%

(El informe de cobertura generado está disponible en `coverage/lcov-report/index.html` tras ejecutar la tarea.)

Qué revisar / criterios para la evaluación
------------------------------------------
- Flujos funcionales (F1–F6):
  - Listado de productos y paginado/visualización según corresponda.
  - Ver detalle de un producto.
  - Crear y editar con validaciones activas.
  - Verificación de ID a través del endpoint dedicado.
  - Eliminación mediante modal tipo bottom-sheet (sin alertas nativas).
- Validaciones:
  - Validadores desacoplados en `web/src/validators` (comprobar mensajes y reglas).
- Modal de eliminación:
  - Comportamiento bottom-sheet, bloqueo de scroll del fondo y manejo de foco mientras está abierto.
- Calidad de código:
  - TypeScript en modo strict.
  - Separación de responsabilidades (servicios, validadores, componentes).
- Tests:
  - Pasan localmente y cobertura acordada.
  - Revisar tests unitarios de servicios, validadores y componentes clave.
- Documentación:
  - Swagger disponible y refleja los endpoints y modelos.
- UX / accesibilidad:
  - Labels correctamente asociados, foco controlado en modal, y mensajes de error accesibles.

Implementación (archivos clave)
-------------------------------
- Entrada / navegación:
  - `web/src/main.tsx`
  - `web/src/App.tsx`
  - `web/src/navigation.tsx`
- Vistas:
  - `web/src/views/ListView.tsx`
  - `web/src/views/DetailView.tsx`
  - `web/src/views/ProductForm.tsx` (Create / Edit)
- Componentes:
  - `web/src/components/DeleteModal.tsx` (modal bottom-sheet con focus-trap)
- Servicios:
  - `web/src/services.ts` (cliente API y métodos de productos)
- Validadores:
  - `web/src/validators/productValidation.ts`
- Backend simulado:
  - `scripts/backend.js`
- Tests:
  - `web/src/tests` (y subcarpetas dentro de `web/src`)

Accesibilidad y UX
------------------
- Formularios: `label` con `htmlFor` / `id`.
- Modal: atrapa el foco y evita scroll del fondo mientras esté abierto.
- Mensajes de validación visibles y descriptivos.
- Comportamiento consistente entre desktop y mobile en la demo (Vite).

Notas técnicas breves
---------------------
- Puerto backend por defecto: 3002. Vite elegirá un puerto disponible para frontend (p. ej. 5173).
- El mock backend expone Swagger UI para facilitar pruebas manuales y revisión de contratos.
- Datos iniciales editables en `scripts/backend.js` (IDs de ejemplo: `prd1`, `prd2`).
