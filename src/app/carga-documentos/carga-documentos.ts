import { Component, OnInit, inject, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { SolicitudInternacion } from '../servicios/solicitud-internacion';
import {
  SolicitudDocumentosService,
  CatalogoDocumento,
  DocumentoCargado,
} from '../servicios/solicitud-documentos';

@Component({
  selector: 'app-carga-documentos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './carga-documentos.html',
  styleUrl: './carga-documentos.css',
})

export class CargaDocumentosComponent implements OnInit {
  
  private readonly solicitudService = inject(SolicitudInternacion);
  private readonly docService = inject(SolicitudDocumentosService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  idSolicitud = 0;
  catalogoDocumentos: CatalogoDocumento[] = [];
  documentosCargados: DocumentoCargado[] = [];

  idDocumentoSeleccionado: number | null = null;
  archivoSeleccionado: File | null = null;
  observaciones = '';

  subiendo = false;
  mensajeEstado = 'En espera de subir un documento';
  tipoAlerta: 'secondary' | 'success' | 'danger' = 'secondary';

  ngOnInit(): void {
    this.idSolicitud = this.solicitudService.datos().idSolicitudInternacion || 0;

    if (!this.idSolicitud) {
      this.router.navigate(['/solicitud-internacion']);
      return;
    }

    this.cargarCatalogo();
    this.cargarListaDocumentos();
  }

  cargarCatalogo(): void {
    this.docService.obtenerCatalogo(this.idSolicitud).subscribe({
      next: (lista) => {
        this.catalogoDocumentos = lista;
        this.idDocumentoSeleccionado = lista.length > 0 ? lista[0].idDocumento : null;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar catálogo de documentos:', err),
    });
  }

  cargarListaDocumentos(): void {
    this.docService.obtenerCargados(this.idSolicitud).subscribe({
      next: (docs) => {
        this.documentosCargados = docs;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar documentos subidos:', err),
    });
  }

  onArchivoSeleccionado(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.archivoSeleccionado = input.files[0];
    } else {
      this.archivoSeleccionado = null;
      this.observaciones = '';
    }
  }

  subirDocumento(): void {
    if (!this.archivoSeleccionado || !this.idDocumentoSeleccionado || this.subiendo) {
      return;
    }

    this.subiendo = true;
    this.docService
      .subirDocumento(
        this.archivoSeleccionado,
        this.idDocumentoSeleccionado,
        this.idSolicitud,
        this.observaciones
      )
      .subscribe({
        next: (resp) => {
          this.subiendo = false;
          this.tipoAlerta = 'success';
          this.mensajeEstado = resp.mensaje || 'Documento guardado exitosamente.';

          // Limpiar selección y refrescar listas
          this.archivoSeleccionado = null;
          this.observaciones = '';
          if (this.fileInput) {
            this.fileInput.nativeElement.value = '';
          }

          this.cargarListaDocumentos();
          this.cargarCatalogo();
          this.cdr.detectChanges();
        },
        error: (err: HttpErrorResponse) => {
          this.subiendo = false;
          this.tipoAlerta = 'danger';
          this.mensajeEstado =
            err.error?.mensaje || 'Ocurrió un problema al subir el archivo.';
          this.cdr.detectChanges();
        },
      });
  }

  finalizarTramite(): void {
    this.router.navigate(['/cierre-tramite', this.idSolicitud]);
  }
  
}
