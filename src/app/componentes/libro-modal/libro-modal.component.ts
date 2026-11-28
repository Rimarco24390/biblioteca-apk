import { Component, inject, Input, OnInit, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonItem, IonIcon,
  IonLabel, IonNote, IonChip, IonSkeletonText, IonText, ModalController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  closeOutline, bookOutline, businessOutline, folderOpenOutline, pricetagOutline, barcodeOutline,
  layersOutline, calendarOutline, documentTextOutline, personOutline,
} from 'ionicons/icons';
import { Biblioteca, fechaCorta, Libro } from '../../servicios/biblioteca';

//Modal del libro
@Component({
  selector: 'app-libro-modal',
  templateUrl: 'libro-modal.component.html',
  styleUrls: ['libro-modal.component.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonItem, IonIcon,
    IonLabel, IonNote, IonChip, IonSkeletonText, IonText],
})
export class LibroModalComponent implements OnInit {
  @Input() codt!: number;
  @Input() codinv!: number;

  private modalCtrl = inject(ModalController);
  private biblioteca = inject(Biblioteca);

  protected readonly fechaCorta = fechaCorta;
  libro = signal<Libro | null>(null);
  error = signal('');

  constructor() {
    addIcons({
      closeOutline, bookOutline, businessOutline, folderOpenOutline, pricetagOutline, barcodeOutline,
      layersOutline, calendarOutline, documentTextOutline, personOutline,
    });
  }

  ngOnInit() {
    this.biblioteca.libro(this.codt).subscribe({
      next: (libro) => this.libro.set(libro),
      error: () => this.error.set('No se pudieron obtener los datos del libro.'),
    });
  }

  documento(l: Libro): string | null {
    const digital = l.tipos.find(t => t.docum);
    return digital?.docum ? this.biblioteca.urlDocumento(digital.docum) : null;
  }

  autores(l: Libro): string {
    return l.autores.map(a => a.nombre).join(', ') || 'Autor no registrado';
  }

  tipos(l: Libro): string {
    return l.tipos.map(t => t.nombre).join(', ');
  }

  cerrar() {
    this.modalCtrl.dismiss();
  }
}
