import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Sesion {
  fecha: string;
  cedula: string | null;
  user: string;
  token: string;
  username: string;
}

//P-Pantalla de Inicio del Sistema:
@Service()
export class Auth {
  private baseUrl = environment.enlace_backend;
  private http = inject(HttpClient);
  private readonly claveSesion = 'currentUser';

  login(usuario: string, clave: string): Observable<Sesion> {
    return this.http.post<Sesion>(this.baseUrl + '/usuarios/login', { login: usuario, passwd: clave })
      .pipe(tap(sesion => localStorage.setItem(this.claveSesion, JSON.stringify(sesion))));
  }

  sesion(): Sesion | null {
    try {
      return JSON.parse(localStorage.getItem(this.claveSesion) ?? 'null');
    } catch {
      return null;
    }
  }

  token(): string {
    return this.sesion()?.token ?? '';
  }

  //Válido hasta su fecha exp
  estaAutenticado(): boolean {
    const token = this.token();
    if (!token) return false;
    try {
      const datos = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return datos.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  logout(): void {
    localStorage.removeItem(this.claveSesion);
  }
}
