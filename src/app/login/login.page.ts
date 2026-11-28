import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonFooter, IonCard, IonCardContent, IonInput,
  IonInputPasswordToggle, IonButton, IonIcon, IonText, IonSpinner,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { personOutline, lockClosedOutline, logInOutline, alertCircleOutline } from 'ionicons/icons';
import { Auth } from '../servicios/auth';

//P-Pantalla de Inicio del Sistema:
@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrls: ['login.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonFooter, IonCard, IonCardContent, IonInput,
    IonInputPasswordToggle, IonButton, IonIcon, IonText, IonSpinner, FormsModule],
})
export class LoginPage {
  auth = inject(Auth);
  router = inject(Router);

  usuario = '';
  clave = '';
  cargando = signal(false);
  error = signal('');

  constructor() {
    addIcons({ personOutline, lockClosedOutline, logInOutline, alertCircleOutline });
  }

  ingresar() {
    this.error.set('');
    if (!this.usuario.trim() || !this.clave) {
      this.error.set('Ingrese su usuario y su password.');
      return;
    }
    this.cargando.set(true);
    this.auth.login(this.usuario.trim(), this.clave).subscribe({
      next: () => {
        this.cargando.set(false);
        this.clave = '';
        this.router.navigate(['/prestamos'], { replaceUrl: true });
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(this.mensaje(err));
      },
    });
  }

  private mensaje(err: HttpErrorResponse): string {
    if (err.status === 0) return 'No se pudo conectar con el servidor.';
    const texto = typeof err.error === 'string' ? err.error : JSON.stringify(err.error ?? '');
    if (texto.includes('dada de baja') || texto.includes('inactivo')) {
      return 'Su usuario está dado de baja. Consulte en la biblioteca.';
    }
    return 'Usuario o password incorrectos.';
  }
}
