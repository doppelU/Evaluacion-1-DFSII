# ◆ CIRCUITO — Tienda de Tecnología (Examen Transversal)

Proyecto de **DSY1104 Desarrollo Fullstack II**. Tienda online con frontend **React** y backend **Spring Boot + MySQL**, autenticación **JWT**, documentación **Swagger**, contenedores **Docker** y despliegue en **AWS** (EC2 + S3).

```
Proyecto-DFSII/
├── backend/   ← Spring Boot 3.5 · Java 21 · JPA · Spring Security + JWT · MySQL 8.4 · Swagger · Docker
├── src/       ← Frontend React 19 + Vite + Bootstrap 5
├── tests/     ← Pruebas unitarias del frontend (Jasmine + Karma)
└── fase-1/    ← Primera versión (HTML + CSS + JS)
```

## Stack

- **Frontend:** React 19 + Vite, react-router-dom (rutas protegidas por rol), Bootstrap 5 responsivo.
- **Backend:** Spring Boot 3.5 (Web, Data JPA, Security, Validation), JWT (jjwt), springdoc-openapi (Swagger), MySQL 8.4.
- **Infraestructura:** Docker (imagen multi-etapa + docker compose), AWS EC2 (API + BD) y S3 (sitio estático).

## Cómo ejecutar en local

1. **Base de datos + backend** (ver detalle en [`backend/README.md`](backend/README.md)):
   ```bash
   cd backend
   docker compose up -d        # MySQL en localhost:3307
   mvn spring-boot:run         # API en http://localhost:8080/api
   ```
   O todo en contenedores: `docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build` (API en http://localhost/api).
2. **Frontend:**
   ```bash
   npm install
   npm run dev                 # http://localhost:5173
   ```
   La URL de la API se configura con `VITE_API_URL` (ver `.env.example`). Por defecto `http://localhost:8080/api`.

- Swagger UI: http://localhost:8080/swagger-ui.html

## Autenticación y seguridad

- `POST /api/auth/login` devuelve un **JWT** firmado (HS256) con expiración; el frontend lo guarda y lo envía en `Authorization: Bearer`.
- La sesión sobrevive a recargas (localStorage) y al iniciar se valida con `GET /api/auth/me`. El token se **renueva** automáticamente con `POST /api/auth/refresh` antes de expirar; si el backend responde 401, se cierra la sesión.
- Contraseñas con hash **BCrypt**; la API nunca devuelve contraseñas.
- Los permisos se validan en el backend (Spring Security por rol). `RutaProtegida` en el frontend solo controla qué vistas se muestran.
- En la compra, el navegador solo envía productos y cantidades: precios, envío, total y stock se calculan en el servidor dentro de una transacción con bloqueo de fila (sin sobreventa).

## Pruebas unitarias (Jasmine + Karma)

```bash
npm test      # ChromeHeadless, 31 pruebas + reporte de cobertura en coverage/
```

- Entorno: Karma + Jasmine, bundle con webpack/babel, componentes montados con `react-dom` (`act`) en un navegador real. Requiere Chrome instalado (ruta en `karma.conf.cjs`, o variable `CHROME_BIN`).
- Cubren: renderizado y renderizado condicional, props, estado/eventos, validadores, filtros, carrito y servicios.
- Mocks: `fetch` se reemplaza con `spyOn` (`tests/helpers.jsx`), así que no necesitan la API levantada.
- 31 pruebas. Cobertura actual: ~74% sentencias, ~77% líneas.
- Backend: `cd backend && mvn test` (14 pruebas de integración con MockMvc + H2).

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

## Despliegue en AWS

Ver [`DESPLIEGUE_AWS.md`](DESPLIEGUE_AWS.md): EC2 t3.small con Docker (API + MySQL) e IP elástica, y frontend estático en S3.
