# CIRCUITO API — Spring Boot + MySQL + JWT

API REST de la tienda CIRCUITO. Spring Boot 3.5 · Java 21 · Spring Data JPA · Spring Security + JWT · MySQL 8.4 · Swagger.

## Ejecutar en local

**Opción A — MySQL en Docker + backend con Maven**
```bash
docker compose up -d     # MySQL en 127.0.0.1:3307 (BD circuito, usuario circuito / circuito123)
mvn spring-boot:run      # http://localhost:8080/api
```

**Opción B — todo en Docker (ensayo de producción)**
```bash
cp .env.prod.example .env.prod     # (PowerShell: Copy-Item .env.prod.example .env.prod) y completar
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
# API en http://localhost/api   ·   Swagger en http://localhost/swagger-ui.html
```

En el primer arranque el `DataSeeder` crea 2 usuarios, 6 categorías y 8 productos.

| Rol | Correo | Contraseña (por defecto) |
|---|---|---|
| admin | admin@circuito.cl | admin123 (`ADMIN_PASSWORD`) |
| cliente | cliente@circuito.cl | cliente123 (`DEMO_USER_PASSWORD`) |

## Swagger

- UI: `/swagger-ui.html` · JSON OpenAPI: `/v3/api-docs` (importable en Postman).
- Para endpoints protegidos: `POST /api/auth/login` → copiar `token` → botón **Authorize** → pegar el token.

## Endpoints

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/login`, `/api/auth/registro` | Público |
| GET / PUT | `/api/auth/me` | Sesión |
| POST | `/api/auth/refresh` (renueva el JWT) | Sesión |
| GET | `/api/productos`, `/api/productos/{id}`, `/api/categorias`, `/api/categorias/{id}` | Público |
| POST / PUT / DELETE | `/api/productos/**`, `/api/categorias/**` | ADMIN |
| GET / POST / PUT / DELETE | `/api/usuarios/**` | ADMIN |
| POST | `/api/pedidos` (compra; invitado o con sesión) | Público |
| GET | `/api/pedidos/mios` | Sesión |
| GET | `/api/pedidos/{id}` | Dueño o ADMIN |
| GET | `/api/pedidos` | ADMIN |
| PATCH | `/api/pedidos/{id}/estado` | ADMIN |

## Modelo de datos

`usuarios` (rol ADMIN/CLIENTE, password BCrypt) · `categorias` · `productos` (N:1 categoría) · `pedidos` (N:1 usuario, opcional) · `pedido_items` (N:1 pedido; guarda nombre y precio al momento de la compra).

## Arquitectura

```
controller/  → endpoints REST + anotaciones Swagger
service/     → lógica de negocio (@Transactional)
repository/  → Spring Data JPA
entity/      → tablas
dto/         → request (con Bean Validation) / response (sin datos sensibles)
security/    → JwtService, JwtAuthFilter
config/      → SecurityConfig (roles, CORS), OpenApiConfig, DataSeeder
exception/   → GlobalExceptionHandler (errores JSON uniformes)
```

## Seguridad

| Riesgo | Cómo se cubre |
|---|---|
| Contraseñas legibles | Hash BCrypt; ningún DTO devuelve la contraseña |
| Registrarse como admin | `/registro` siempre crea rol cliente |
| Saltarse permisos desde el front | Cada endpoint se valida en Spring Security por rol |
| Token de usuario eliminado o degradado | El filtro JWT busca al usuario en la BD en cada petición |
| Manipular precios o total | El cliente envía solo `productoId` y `cantidad`; el servidor calcula todo |
| Sobreventa por compras simultáneas | Transacción con `SELECT ... FOR UPDATE` sobre el stock |
| Quedarse sin administradores | No se puede eliminar/degradar a uno mismo ni al último admin |
| Enumerar correos en el login | Mensaje genérico y hash de relleno (tiempo parejo) |
| Filtrar errores internos | `GlobalExceptionHandler` responde JSON sin stack traces |
| Cualquier web llamando a la API | CORS con lista blanca (`CORS_ORIGINS`) |
| BD expuesta | En producción MySQL no publica puertos (solo red interna de Docker) |
| Secretos en el código | Todo por variables de entorno (`.env.prod` fuera de git) |

## Pruebas

```bash
mvn test    # 14 pruebas de integración (MockMvc + H2 en memoria)
```
Cubren: catálogo público, login/registro, validaciones, 401/403 por rol, refresh del token, CRUD de productos, compra con cálculo de totales y stock, stock insuficiente, cancelación con devolución de stock y Swagger.
