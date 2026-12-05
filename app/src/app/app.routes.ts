import type { Routes } from '@angular/router';

import { authGuard, sinSesionGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'gastos',
    pathMatch: 'full',
  },
  {
    path: 'login',
    canActivate: [sinSesionGuard],
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'registro',
    canActivate: [sinSesionGuard],
    loadComponent: () => import('./pages/registro/registro.page').then((m) => m.RegistroPage),
  },
  {
    // Pantalla principal: solo con sesión iniciada
    path: 'gastos',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/gastos/gastos.page').then((m) => m.GastosPage),
  },
  {
    // Formulario reactivo para registrar un gasto (se abre con el botón flotante)
    path: 'gastos/nuevo',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/nuevo-gasto/nuevo-gasto.page').then((m) => m.NuevoGastoPage),
  },
  {
    path: '**',
    redirectTo: 'gastos',
  },
];
