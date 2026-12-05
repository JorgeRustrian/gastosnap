import type { HttpInterceptorFn } from '@angular/common/http';
import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { NavController } from '@ionic/angular';
import { catchError, from, switchMap, throwError } from 'rxjs';

import { AvisosService } from '../services/avisos.service';
import { SesionService } from '../services/sesion.service';

/**
 * Agrega el encabezado "Authorization: Bearer <token>" a las peticiones
 * protegidas. Si el backend responde 401 (token vencido o inválido), cierra
 * la sesión y regresa al inicio de sesión.
 */
export const authInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const sesion = inject(SesionService);
  const nav = inject(NavController);
  const avisos = inject(AvisosService);

  // El registro y el login son públicos: no llevan token
  if (peticion.url.includes('/auth/')) {
    return siguiente(peticion);
  }

  return from(sesion.obtenerToken()).pipe(
    switchMap((token) => {
      const conToken = token
        ? peticion.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
        : peticion;
      return siguiente(conToken);
    }),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        void sesion.borrar().then(async () => {
          await nav.navigateRoot('/login');
          await avisos.error('Tu sesión venció, inicia sesión de nuevo');
        });
      }
      return throwError(() => error);
    }),
  );
};
