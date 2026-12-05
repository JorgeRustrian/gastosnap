# GastoSnap

Aplicación móvil para el control de gastos personales con la fotografía del recibo. Evaluación final del curso Desarrollo Móvil, Universidad Da Vinci de Guatemala.

- **Estudiante:** Jorge Estuardo Rustrián del Pinal
- **Carné:** 202404318

## Contenido del repositorio

| Carpeta   | Contenido                                                                                                                              |
|-----------|----------------------------------------------------------------------------------------------------------------------------------------|
| `app`     | Aplicación Ionic 9 con Angular 22, TypeScript y componentes standalone; Capacitor 9 con la plataforma Android.                          |
| `backend` | API REST con Spring Boot 4.1, Java 25, Spring Security (JWT) y MySQL 8.4 en Docker. Detalles en [backend/README.md](backend/README.md). |

## Funcionalidades

- Registro e inicio de sesión con formularios basados en plantilla (ngModel y ngForm). El token se guarda con Capacitor Preferences y se envía en cada petición con un interceptor; la pantalla principal está protegida con un guard.
- Formulario reactivo para registrar un gasto, con el validador personalizado de fecha no futura y la nota obligatoria cuando la categoría es Otros.
- Fotografía del recibo con `@capacitor/camera`: permisos, vista previa, reducción de la imagen y foto obligatoria desde Q100.00.
- Listado de gastos con el total acumulado, filtro por categoría y eliminación con confirmación.

## Cómo ejecutarlo

### 1. Backend

Requiere JDK 25 y Docker Desktop. Desde la carpeta `backend`:

```
docker compose up -d
.\gradlew.bat bootRun
```

La API queda en `http://localhost:8080`; desde el emulador de Android se alcanza en `http://10.0.2.2:8080`.

### 2. Aplicación

Requiere Node.js y Android Studio con un emulador. Desde la carpeta `app`:

```
npm install
npm run build
npx cap sync android
npx cap open android
```

En Android Studio se ejecuta la aplicación en el emulador. La dirección del backend está en `src/environments/environment.prod.ts`; para un teléfono físico se cambia `10.0.2.2` por la IP de la computadora en la red.
