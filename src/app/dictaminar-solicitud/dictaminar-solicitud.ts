import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SolicitudInternacion } from '../servicios/solicitud-internacion';
import { DocumentoCargado, SolicitudDocumentosService } from '../servicios/solicitud-documentos';
import { DatosSolicitudInternacion, DocumentoDictamenPayload, DictamenSolicitudPayload } from '../modelos/solicitud-internacion-modelo';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  imports: [FormsModule, CommonModule],
  selector: 'app-dictaminar-solicitud',
  styleUrl: './dictaminar-solicitud.css',
  templateUrl: './dictaminar-solicitud.html',
})

export class DictaminarSolicitudComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly solicitudService = inject(SolicitudInternacion);
  private readonly solicitudDocumentosService = inject(SolicitudDocumentosService);

  readonly solicitud = signal<DatosSolicitudInternacion | null>(null);
  readonly documentos = signal<DocumentoCargado[]>([]);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);
  readonly mensajeExito = signal<string | null>(null);  

  constructor(private sanitizer:DomSanitizer ){}

  // Campos para el dictamen
  decision = signal<'APROBADA' | 'RECHAZADA' | ''>('');
  observaciones = signal('');  

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = Number(idParam);

    if (!idParam || Number.isNaN(id) || id <= 0) {
      this.error.set('El identificador de la solicitud no es válido.');
      return;
    }

    this.cargarSolicitud(id); 
  }
  
  cargarSolicitud(id: number): void {
    this.cargando.set(true);
    this.error.set(null);

    this.solicitudService.obtenerSolicitudPorId(id).subscribe({
      next: (data) => {
        this.solicitud.set(data);
        this.cargando.set(false);
        this.cargarDocumentos(id);
      },
      error: (err) => {
        console.error('Error al cargar la solicitud:', err);
        this.error.set('No fue posible obtener los datos de la solicitud.');
        this.cargando.set(false);
      }
    });
  } 
    
  private cargarDocumentos(idSolicitud: number): void {
    this.solicitudDocumentosService.obtenerCargados(idSolicitud).subscribe({
      next: (docs) => {
        this.documentos.set(docs);
      },
      error: (err) => {
        console.error('Error al cargar documentos:', err);
      }
    });
  }
  
  private cargarLisraSolicitudes(): void{
    this.router.navigate(['/lista-solicitudes']);
  }

  obtenerUrlSegura(nombreDocumento: string | null): SafeResourceUrl | '' {
    if (!nombreDocumento) {
      return '';
    }
    const url = `https://localhost:7114/api/SolicitudInternacionDocumentos/obtener-documento/${encodeURIComponent(nombreDocumento)}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  cambiarEstatusDocumento(idDocumento: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const nuevoStatus = input.checked ? true : false;
    this.documentos.update((listaActual) =>
      listaActual.map((doc) =>
        doc.idSolicitudInternacionDocumento === idDocumento
          ? { ...doc, statusDocumento: nuevoStatus } // Devuelve una copia actualizada de ese documento
          : doc                  // Los demás documentos quedan intactos
      )
    );
  }  

  private mapearDecisionAStatus(decision: 'APROBADA' | 'RECHAZADA' | ''): number | null {
    switch (decision) {
      case 'APROBADA':
        return 4; // Ejemplo: 3 = Aprobada / Aceptada
      case 'RECHAZADA':
        return 3; // Ejemplo: 5 = Rechazada
      default:
        return null;
    }
  }

  guardarDictamen(): void {
    
    const sol = this.solicitud();
    const idSolicitud = sol?.idSolicitudInternacion;

    if (!idSolicitud || this.guardando()) {
      return;
    }

    const statusSolicitud = this.mapearDecisionAStatus(this.decision());
    if (!statusSolicitud) {
      this.error.set('Selecciona una decisión para el dictamen.');
      return;
    }

    // Si se rechaza, exige observaciones
    const obsLimpia = this.observaciones().trim();
    if (this.decision() === 'RECHAZADA' && !obsLimpia) {
      this.error.set('Debes indicar las observaciones cuando la solicitud es rechazada.');
      return;
    }

    this.error.set(null);
    this.mensajeExito.set(null);
    this.guardando.set(true);

    const payload: DictamenSolicitudPayload = {
      statusSolicitud,
      observaciones: obsLimpia || null,
      fechaCierre: new Date().toISOString(),
      documentos: this.documentos().map((doc): DocumentoDictamenPayload => ({
        idSolicitudInternacionDocumento: doc.idSolicitudInternacionDocumento,
        statusDocumento: doc.statusDocumento ? true : false,
      })),
    };

    this.solicitudService.dictaminarSolicitud(idSolicitud, payload).subscribe({
      next: () => {
        this.guardando.set(false);
        this.mensajeExito.set('El dictamen se guardó correctamente.');
        this.cargarLisraSolicitudes();
      },
      error: (err) => {
        console.error('Error al guardar el dictamen:', err);
        this.guardando.set(false);
        this.error.set('No fue posible guardar el dictamen.');
      },
    });
  }  

}
