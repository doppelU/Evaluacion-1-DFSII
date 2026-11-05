# ◆ CIRCUITO — Tienda de Tecnología (Evaluación Parcial 2)

Segunda fase del proyecto de **DSY1104 Desarrollo Fullstack II**. La tienda de la fase 1 (HTML + JS + LocalStorage) fue migrada a **React**, con una **API REST** (json-server), **react-router** y **Bootstrap 5** responsivo.

## Stack

- React 19 + Vite
- react-router-dom (enrutamiento, rutas protegidas por rol)
- Bootstrap 5 (CSS) sobre el sistema de diseño propio de CIRCUITO
- json-server (API REST sobre `db.json`)

## Cómo ejecutar

```bash
npm install
npm start        # levanta la API (3001) y la web (5173) a la vez
```

También por separado: `npm run api` y `npm run dev`. `npm run reset-db` restaura `db.json` desde `db.seed.json`.

- Web: http://localhost:5173
- API: http://localhost:3001 (`/productos`, `/categorias`, `/usuarios`, `/pedidos`)

La URL de la API se puede cambiar con la variable `VITE_API_URL`.

## Pruebas unitarias (Jasmine + Karma)

```bash
npm test      # ChromeHeadless, 27 pruebas + reporte de cobertura en coverage/
```

- Entorno: Karma + Jasmine, bundle con webpack/babel, componentes montados con `react-dom` (`act`) en un navegador real. Requiere Chrome instalado (ruta en `karma.conf.cjs`, o variable `CHROME_BIN`).
- Cubren: renderizado y renderizado condicional, props, estado/eventos, validadores, filtros, carrito y servicios.
- Mocks: `fetch` se reemplaza con `spyOn` (`tests/helpers.jsx`), así que no necesitan la API levantada.
- Cobertura actual: ~77% sentencias, ~81% líneas.

## Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@circuito.cl` | `admin123` |
| Cliente | `cliente@circuito.cl` | `cliente123` |

Para ver la vista de pago rechazado, usa una tarjeta terminada en `0000` en el checkout.

## Rutas

| Ruta | Vista | Acceso |
|---|---|---|
| `/` | Inicio (carrusel, categorías, ofertas) | Público |
| `/catalogo` | Catálogo con búsqueda, filtro, orden | Público |
| `/categorias`, `/categorias/:id` | Categorías y productos por categoría | Público |
| `/ofertas` | Productos con descuento | Público |
| `/producto/:id` | Detalle de producto | Público |
| `/carrito` → `/checkout` | Carrito y pago | Público (datos autocompletados si hay sesión) |
| `/compra-exitosa/:id`, `/compra-fallida` | Resultado del pago | Público |
| `/login`, `/registro` | Autenticación | Público |
| `/mi-cuenta` | Perfil e historial de pedidos | Sesión |
| `/admin` (+ `productos`, `categorias`, `usuarios`, `pedidos`) | Panel administrativo con CRUD | Administrador |

## Estructura

```
src/
├── services/    # capa de datos: cliente HTTP + CRUD por recurso (productos, categorias, usuarios, pedidos)
├── context/     # AuthContext (sesión), CartContext (carrito), ToastContext (avisos)
├── hooks/       # useFetch, useFormulario, useCatalogo, useLocalStorage
├── components/  # componentes reutilizables (ProductCard, Modal, CampoFormulario, ...)
├── pages/       # una página por ruta; pages/admin para el panel
├── utils/       # formato, validadores, filtros, costos de envío
└── styles/      # circuito.css
```

## Notas

- Las contraseñas se guardan en texto plano en `db.json` y el control de roles es solo de interfaz: aceptable para el alcance académico, no para producción.
