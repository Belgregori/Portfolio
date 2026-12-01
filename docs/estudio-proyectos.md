# Guía de estudio — Datuvia, AutoRent, CherrySkincare

Lectura del código local. No es el texto del portfolio. Ahí no se publican fallas de seguridad.

## Selección

Los tres entran. No hay un cuarto proyecto backend del mismo peso en lo que revisé.

- Datuvia muestra Python, FastAPI, PostgreSQL y pgvector.
- AutoRent muestra el dominio más grande en Java: reservas, roles y permisos.
- CherrySkincare muestra la seguridad más cuidada en Java: JWT, refresh, límite de intentos.

Ninguno tiene demo pública encontrada. El enlace de cada uno es el repositorio.

## Datuvia

Qué hace: un espacio carga archivos. El modelo responde con fragmentos de esos archivos.

Stack: Python, FastAPI, PostgreSQL 16, pgvector, SQLAlchemy, Alembic, Docker Compose, React 19, Vite. Carpetas: `backend/app/api`, `core`, `db`, `services`, `frontend`.

Tablas en `backend/app/db/models.py`: users, workspaces, documents, document_chunks, chat_sessions, chat_messages.

Rutas: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/workspaces`, `/api/docs`, `/api/chat`, `GET /health`.

Auth: bcrypt en `security.py`. JWT con `sub` y `exp` (24 h), firmado con `SECRET_KEY` del entorno y HS256. No hay refresh token. `jwt_secret` y `jwt_expire_minutes` en `config.py` no arman el token.

Validación: email con arroba y punto, contraseña de 8 a 72 bytes, nombre de workspace no vacío, extensiones y 20 MB en documentos.

Errores: 400, 401, 409. El procesamiento en segundo plano pasa el documento a `error` si falla.

Tests: `tests/test_auth.py`, `test_health.py`, `test_chunking.py`, `test_chat.py`.

Docker: `docker-compose.yml` levanta pgvector y la API. La clave de Postgres del compose está en el archivo. Es un entorno local, no un secreto de producción, pero no hay que presentarla como gestión de credenciales.

SQL: el acceso a tablas de usuario usa el ORM. La búsqueda híbrida arma un `tsquery` con tokens, no con la frase cruda. No afirmes una defensa propia contra SQL injection más allá de eso.

Pendiente de confirmar con vos: qué partes del RAG escribiste sin asistencia.

## AutoRent

Qué hace: alquiler de vehículos. Usuarios, flota, reservas, favoritos, reseñas y admin.

Stack: Java 17, Spring Boot, Spring Security, JPA, MySQL, React, Vite. No encontré Dockerfile en el backend.

Rutas principales: `/usuarios/register` y `/login`, `/api/productos`, `/api/categorias`, `/api/caracteristicas`, `/api/reservas`, `/api/resenas`, `/api/favoritos`, `/api/admin`.

Auth: BCrypt. JWT en `JwtUtil`. Varias rutas de admin piden `ROLE_ADMIN`. Hay `PermissionFilter` además del filtro JWT. Reservas piden autenticación.

Tests: controladores y servicios de usuarios, reservas, productos, categorías, reseñas, favoritos y permisos.

Problemas, no los publiques en la home:

- En `JwtUtil.java` la clave que firma los JWT está escrita en el código. Hay que pasarla a una variable de entorno y rotarla. No copies esa clave en ningún lado.
- `GET /api/admin/users-with-permissions` está en `permitAll` en `WebConfig.java` y el método devuelve id, nombre, apellido, email, roles y permisos de todos los usuarios. Hay que exigir `ROLE_ADMIN`.
- `/api/favoritos/**` también está en `permitAll`. El controlador, si no hay usuario en el contexto, responde 401 en el listado. La regla de seguridad y el controlador no coinciden. La regla debería pedir autenticación.
- CSRF está desactivado. En una API con JWT en el header, y no en una cookie de sesión, el navegador no adjunta el token solo. Eso es defendible si lo explicás así. No digas que "Spring lo trae desactivado".

SQL: JPA usa parámetros. No vi una consulta armada con concatenar el texto del usuario.

## CherrySkincare

Qué hace: tienda. Catálogo, cuentas, pedidos y admin.

Stack: Java 17, Spring Boot 3.2, Security, JPA, MySQL, JWT, Cloudinary, React 19, Vite, i18next. Hay `backend/Dockerfile`.

Auth: BCrypt, access token, refresh token, logout, recupero de contraseña, límite de intentos. Headers: nosniff, frame deny, referrer, CSP y HSTS. `/api/admin/**` pide ADMIN, salvo el GET de categorías que es público a propósito. `/api/images/upload` pide ADMIN.

Tests: JWT, seguridad, usuarios, productos, pedidos, admin, intentos de login.

Problema: en `SecurityConfig.java`, `/api/products/**` es `permitAll` para todos los métodos. En `ProductController` también hay POST, PUT y DELETE bajo esa ruta. Esas escrituras quedan públicas aunque el alta del admin esté en `/api/admin/products`. Hay que dejar público solo el GET del catálogo.

CSRF desactivado con un comentario en `SecurityConfig`: API sin cookie de sesión. El token hay que mandarlo en cada request.

La clave JWT se lee de `jwt.secret`. Confirmá que ese valor sale del entorno y no de un default commiteado antes de decirlo en una entrevista.

## Preguntas que vas a poder responder cuando repases esta guía

Datuvia. ¿Dónde está la contraseña? En `users.hashed_password`, salida de bcrypt. ¿Qué viaja en el JWT? El id en `sub` y el vencimiento en `exp`.

AutoRent. ¿Dónde se decide quién entra a una ruta? En `WebConfig.securityFilterChain` y en anotaciones `PreAuthorize` de reservas. ¿Qué no mostrarías como logro de seguridad? La clave en el código y el listado de usuarios público.

Cherry. ¿Qué tiene este proyecto que Datuvia no tiene? Refresh token, límite de intentos y headers. ¿Qué corregirías primero? Que crear o borrar un producto por `/api/products` no sea público.
