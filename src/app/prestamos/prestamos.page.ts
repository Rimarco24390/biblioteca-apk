import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonIcon, IonCard, IonCardHeader,
  IonCardTitle, IonCardSubtitle, IonCardContent, IonBadge, IonLabel, IonSegment, IonSegmentButton,
  IonRefresher, IonRefresherContent, IonSkeletonText, IonText, IonAvatar, IonProgressBar,
  AlertController, ModalController, RefresherCustomEvent,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  logOutOutline, bookOutline, calendarOutline, timeOutline, checkmarkCircleOutline, alertCircleOutline,
  libraryOutline, homeOutline, arrowForwardOutline,
} from 'ionicons/icons';
import { Auth } from '../servicios/auth';
import { Biblioteca, fechaCorta, hoyIso, MiPrestamo, tipoPrestamo } from '../servicios/biblioteca';
import { PrestamoModalComponent } from '../componentes/prestamo-modal/prestamo-modal.component';

type Filtro = 'todos' | 'pendientes' | 'devueltos';

//P-Mis Prestamos:
@Component({
  selector: 'app-prestamos',
  templateUrl: 'prestamos.page.html',
  styleUrls: ['prestamos.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonIcon, IonCard, IonCardHeader,
    IonCardTitle, IonCardSubtitle, IonCardContent, IonBadge, IonLabel, IonSegment, IonSegmentButton,
    IonRefresher, IonRefresherContent, IonSkeletonText, IonText, IonAvatar, IonProgressBar],
})
export class PrestamosPage implements OnInit {
  private auth = inject(Auth);
  private biblioteca = inject(Biblioteca);
  private router = inject(Router);
  private modalCtrl = inject(ModalController);
  private alerta = inject(AlertController);

  protected readonly fechaCorta = fechaCorta;
  protected readonly tipoPrestamo = tipoPrestamo;

  sesion = this.auth.sesion();
  prestamos = signal<MiPrestamo[] | null>(null);
  error = signal('');
  filtro = signal<Filtro>('todos');

  visibles = computed(() => {
    const lista = this.prestamos() ?? [];
    if (this.filtro() === 'pendientes') return lista.filter(p => p.pendientes > 0);
    if (this.filtro() === 'devueltos') return lista.filter(p => p.pendientes === 0);
    return lista;
  });

  constructor() {
    addIcons({
      logOutOutline, bookOutline, calendarOutline, timeOutline, checkmarkCircleOutline, alertCircleOutline,
      libraryOutline, homeOutline, arrowForwardOutline,
    });
  }

  ngOnInit() {
    this.cargar();
  }

  cargar(evento?: RefresherCustomEvent) {
    this.error.set('');
    this.biblioteca.misPrestamos().subscribe({
      next: (lista) => {
        this.prestamos.set(lista);
        evento?.target.complete();
      },
      error: (err) => {
        this.error.set(err.status === 0 ? 'No se pudo conectar con el servidor.' : 'No se pudieron obtener sus préstamos.');
        this.prestamos.set([]);
        evento?.target.complete();
      },
    });
  }

  cambiarFiltro(valor: unknown) {
    this.filtro.set(valor as Filtro);
  }

  vencido(p: MiPrestamo): boolean {
    return p.pendientes > 0 && p.ffin < hoyIso();
  }

  avance(p: MiPrestamo): number {
    return p.libros ? (p.libros - p.pendientes) / p.libros : 0;
  }

  iniciales(): string {
    const nombre = this.sesion?.user ?? '';
    return nombre.split(' ').filter(x => x).slice(0, 2).map(x => x[0].toUpperCase()).join('');
  }

  async verPrestamo(p: MiPrestamo) {
    const modal = await this.modalCtrl.create({
      component: PrestamoModalComponent,
      componentProps: { prestamo: p },
    });
    await modal.present();
  }

  async salir() {
    const alerta = await this.alerta.create({
      header: 'Cerrar sesión',
      message: '¿Seguro que desea salir?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salir',
          role: 'confirm',
          handler: () => {
            this.auth.logout();
            this.router.navigate(['/login'], { replaceUrl: true });
          },
        },
      ],
    });
    await alerta.present();
  }
}
