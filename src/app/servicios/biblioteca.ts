import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface MiPrestamo {
  codp: number;
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  libros: number;
  pendientes: number;
}

export interface LibroPrestado {
  codinv: number;
  codt: number;
  titulo: string;
  estado: number;
}

export interface Libro {
  codt: number;
  titulo: string;
  resumen: string | null;
  isbn: string | null;
  edicion: number | null;
  fechapub: string | null;
  area: string;
  editorial: string;
  autores: { coda: number; nombre: string }[];
  tipos: { codtipo: number; nombre: string; sw: number; docum: string | null }[];
}

//P-Mis Prestamos:
@Service()
export class Biblioteca {
  private baseUrl = environment.enlace_backend;
  private http = inject(HttpClient);

  misPrestamos(): Observable<MiPrestamo[]> {
    return this.http.get<MiPrestamo[]>(this.baseUrl + '/mis-prestamos');
  }

  librosDelPrestamo(codp: number): Observable<LibroPrestado[]> {
    return this.http.get<LibroPrestado[]>(this.baseUrl + '/mis-prestamos/' + codp);
  }

  libro(codt: number): Observable<Libro> {
    return this.http.get<Libro>(this.baseUrl + '/textos/' + codt);
  }

  urlDocumento(docum: string): string {
    return this.baseUrl + '/documentos/' + encodeURIComponent(docum);
  }
}

//2026-11-16 -> 16/11/2026
export function fechaCorta(iso: string | null | undefined): string {
  if (!iso) return '—';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

export function hoyIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

//1=Domicilio, 2=Sala
export function tipoPrestamo(tipopres: number): string {
  return tipopres === 2 ? 'En Sala' : 'Domicilio';
}
