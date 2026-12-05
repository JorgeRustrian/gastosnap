import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';

import { SesionService } from '../services/sesion.service';

/** Protege la pantalla principal: si no hay sesión guardada, redirige al login. */
export const authGuard: CanActivateFn = async () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  const token = await sesion.obtenerToken();
  return token ? true : router.createUrlTree(['/login']);
};

/**
 * El login y el registro son para quien no ha entrado: si ya hay sesión,
 * va directo a los gastos.
 */
export const sinSesionGuard: CanActivateFn = async () => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  const token = await sesion.obtenerToken();
  return token ? router.createUrlTree(['/gastos']) : true;
};
