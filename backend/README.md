# GastoSnap - Backend

API REST de GastoSnap: registro de usuarios, inicio de sesión con token JWT y registro de gastos con la fotografía del recibo. Está hecha con Spring Boot 4.1 y Java 25, y guarda los datos en MySQL 8.4.

## Requisitos

- JDK 25
- Docker Desktop (para MySQL)
- Node.js, solo para el script de pruebas

## Cómo ejecutarlo

1. Levantar MySQL en el puerto 3307. La primera vez se crean solas la base `gastosnap` y sus tablas con `database/schema.sql`:

   ```
   docker compose up -d
   ```

2. Iniciar la API en el puerto 8080:

   ```
   .\gradlew.bat bootRun
   ```

3. Probar todos los endpoints desde la terminal (opcional):

   ```
   node pruebas/probar-api.mjs
   ```

Desde el emulador de Android la API se alcanza en `http://10.0.2.2:8080`.

## Endpoints

| Método | Endpoint                     | Token | Descripción                                                                 |
|--------|------------------------------|-------|-----------------------------------------------------------------------------|
| POST   | `/auth/registro`             | No    | Crea un usuario con nombre, correo y contraseña (se guarda cifrada con BCrypt). |
| POST   | `/auth/login`                | No    | Valida el correo y la contraseña y devuelve el token con los datos del usuario. |
| POST   | `/gastos`                    | Sí    | Crea un gasto con su fotografía opcional (multipart/form-data).            |
| GET    | `/gastos`                    | Sí    | Devuelve los gastos del usuario del token, del más reciente al más antiguo. |
| DELETE | `/gastos/{id}`               | Sí    | Elimina el gasto solo si es del usuario del token, junto con su fotografía. |
| GET    | `/uploads/recibos/{archivo}` | No    | Fotografía de un recibo; la URL completa viene en el campo `fotoUrl`.       |

Los endpoints protegidos esperan el encabezado `Authorization: Bearer <token>`. Las respuestas JSON tienen el formato `success`, `message` y `body`.

`POST /gastos` recibe los campos `descripcion`, `monto`, `categoria`, `fecha` (AAAA-MM-DD), `nota` y `foto` (el archivo).

## Reglas de un gasto

El servidor revisa las mismas reglas que el formulario de la aplicación:

- **Descripción:** obligatoria, de 3 a 50 caracteres.
- **Monto:** obligatorio, mayor que 0 y con 2 decimales como máximo.
- **Categoría:** Alimentación, Transporte, Servicios, Entretenimiento u Otros.
- **Fecha:** obligatoria y no puede ser futura.
- **Nota:** opcional, de 150 caracteres como máximo; es obligatoria si la categoría es Otros.
- **Foto:** JPG o PNG de hasta 5 MB; es obligatoria si el monto es de Q100.00 o más.

## Códigos de respuesta

| Código | Cuándo                                                                 |
|--------|------------------------------------------------------------------------|
| 200    | Consulta, login o eliminación correcta.                                |
| 201    | Usuario o gasto creado.                                                |
| 400    | Petición mal formada (por ejemplo, un id que no es número).            |
| 401    | Sin token, token vencido o alterado, o correo y contraseña incorrectos. |
| 404    | El gasto no existe o es de otro usuario.                               |
| 409    | Ya existe una cuenta con ese correo.                                   |
| 413    | La fotografía pesa más de 5 MB.                                        |
| 415    | La fotografía no es JPG ni PNG, o el gasto no viene como multipart.    |
| 422    | Datos inválidos; `body` trae el mensaje de cada campo con error.       |

## Fotografías de los recibos

Se guardan como archivos en la carpeta `uploads/recibos` con un nombre aleatorio (UUID), y en la tabla `gastos` queda el nombre del archivo. El servidor publica esa carpeta, así que cada fotografía tiene su propia URL. Al eliminar un gasto también se borra su archivo. La carpeta `uploads` no se sube al repositorio.

## Estructura

Arquitectura por capas dentro del paquete `com.gastosnap.backend`:

- `controller`: recibe las peticiones HTTP y responde.
- `service`: lógica de negocio (`AuthService`, `GastoService` con las validaciones y `ReciboService` para los archivos).
- `repository`: acceso a la base de datos con Spring Data JPA.
- `entity`: clases que representan las tablas `usuarios` y `gastos`.
- `dto`: datos de entrada (`request`) y de salida (`response`).
- `security`: generación y validación del token JWT.
- `config`: Spring Security, CORS y la publicación de la carpeta de recibos.
- `exception`: manejo de errores con su código HTTP.

## Ver la base de datos

```
docker exec -it gastosnap-mysql mysql --default-character-set=utf8mb4 -ugastosnap -pgastosnap123 gastosnap
```
