import { Component, inject, Input, OnInit, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonListHeader, IonItem,
  IonIcon, IonLabel, IonNote, IonBadge, IonSkeletonText, IonText, IonProgressBar, ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  closeOutline, calendarOutline, playOutline, flagOutline, homeOutline, libraryOutline, bookOutline,
  timeOutline, checkmarkCircleOutline,
} from 'ionicons/icons';
import { Biblioteca, fechaCorta, hoyIso, LibroPrestado, MiPrestamo, tipoPrestamo } from '../../servicios/biblioteca';
import { LibroModalComponent } from '../libro-modal/libro-modal.component';

//Modal del préstamo
@Component({
  selector: 'app-prestamo-modal',
  templateUrl: 'prestamo-modal.component.html',
  styleUrls: ['prestamo-modal.component.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonListHeader, IonItem,
    IonIcon, IonLabel, IonNote, IonBadge, IonSkeletonText, IonText, IonProgressBar],
})
export class PrestamoModalComponent implements OnInit {
  @Input() prestamo!: MiPrestamo;

  private modalCtrl = inject(ModalController);
  private biblioteca = inject(Biblioteca);

  protected readonly fechaCorta = fechaCorta;
  protected readonly tipoPrestamo = tipoPrestamo;
  libros = signal<LibroPrestado[] | null>(null);
  error = signal('');

  constructor() {
    addIcons({
      closeOutline, calendarOutline, playOutline, flagOutline, homeOutline, libraryOutline, bookOutline,
      timeOutline, checkmarkCircleOutline,
    });
  }

  ngOnInit() {
    this.biblioteca.librosDelPrestamo(this.prestamo.codp).subscribe({
      next: (libros) => this.libros.set(libros),
      error: () => this.error.set('No se pudieron obtener los libros del préstamo.'),
    });
  }

  vencido(): boolean {
    return this.prestamo.pendientes > 0 && this.prestamo.ffin < hoyIso();
  }

  avance(): number {
    const p = this.prestamo;
    return p.libros ? (p.libros - p.pendientes) / p.libros : 0;
  }

  //Abre el modal del libro encima
  async verLibro(libro: LibroPrestado) {
    const modal = await this.modalCtrl.create({
      component: LibroModalComponent,
      componentProps: { codt: libro.codt, codinv: libro.codinv },
      breakpoints: [0, 0.75, 1],
      initialBreakpoint: 0.75,
      expandToScroll: false,
    });
    await modal.present();
  }

  cerrar() {
    this.modalCtrl.dismiss();
  }
}
