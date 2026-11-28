import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

//Solo con sesión
export const authGuard: CanActivateFn = () => {
  return inject(Auth).estaAutenticado() ? true : inject(Router).createUrlTree(['/login']);
};

//Con sesión no vuelve al login
export const invitadoGuard: CanActivateFn = () => {
  return inject(Auth).estaAutenticado() ? inject(Router).createUrlTree(['/prestamos']) : true;
};
