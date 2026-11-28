import type { Routes } from '@angular/router';
import { authGuard, invitadoGuard } from './servicios/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'prestamos',
    canActivate: [authGuard],
    loadComponent: () => import('./prestamos/prestamos.page').then((m) => m.PrestamosPage),
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
