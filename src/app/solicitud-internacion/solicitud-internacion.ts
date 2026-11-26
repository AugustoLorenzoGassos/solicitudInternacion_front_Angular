import { Component, inject, ChangeDetectorRef, ViewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DatosSolicitudInternacion } from '../modelos/solicitud-internacion-modelo';
import { SolicitudInternacion } from '../servicios/solicitud-internacion';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { UppService } from '../servicios/uppService';
import { UppDTO } from '../modelos/uppDTO';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-solicitud-internacion',
  styleUrl: './solicitud-internacion.css',
  templateUrl: './solicitud-internacion.html',
})

export class SolicitudInternacionComponent {

  @ViewChild('formSolicitud') formSolicitud?: NgForm;

  private router = inject(Router);
  private solicitudService = inject(SolicitudInternacion);
  private uppService = inject(UppService);
  private cdr = inject(ChangeDetectorRef);
  
  readonly patronCorreo = '^[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}$';
  readonly patronCelular = '^[0-9]{10}$';

  datosUppOrigen: UppDTO | null = null;
  datosUppDestino: UppDTO | null = null;
  cargandoUpp = false;

  modelo: DatosSolicitudInternacion = { ...this.solicitudService.datos() };

  mostrarContinuarTramite = false;
  mostrarModalUPP = false;
  mostrarFormularioAltaUPP = false;
  pestanaModal: 'productor' | 'upp' = 'productor';
  alertaOrigen = '';
  alertaDestino = '';
  etiquetaMotivoTraslado = '';
  erroresValidacion: string[] = [];
    
  // Mantiene el celular limpio (solo dígitos, máximo 10)
  onCelularInput(valor: string): void {
    this.modelo.numeroCelular = (valor ?? '').replace(/\D/g, '').slice(0, 10);
  }  

  consultarClaveUpp(clave: string, tipo: 'O' | 'D'): void {
    const claveLimpia = clave.trim();
    if (!claveLimpia) {
      if (tipo === 'O') {
        this.alertaOrigen = 'Ingresa una clave UPP/PSG de origen.';
      } else {
        this.alertaDestino = 'Ingresa una clave UPP/PSG de destino.';
      }
      return;
    }

    this.cargandoUpp = true;
    if (tipo === 'O') {
      this.alertaOrigen = '';
    } else {
      this.alertaDestino = '';
    }

    this.uppService.obtenerPorClave(claveLimpia).subscribe({
      next: (upp) => {
        this.cargandoUpp = false;
        if (tipo === 'O') {
          this.datosUppOrigen = upp;
          // Aquí asignas a tu modelo los campos de origen (productor, predio, municipio, etc.)
          this.alertaOrigen = "Datos del origen registrados correctamente";
        } else {
          this.datosUppDestino = upp;
          // Aquí asignas a tu modelo los campos de destino (productor, predio, municipio, etc.)
          this.alertaDestino = "Datos del destino registrados correctamente";
        }
        this.mostrarContinuarTramite = !!(this.datosUppOrigen && this.datosUppDestino);

        if (this.mostrarContinuarTramite) {
          this.calcularMotivoTraslado();
        }

        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.cargandoUpp = false;
        if (err.status === 404) {
          if (tipo === 'O') {
            this.alertaOrigen = 'La clave UPP/PSG de origen no se encontró.';
          } else {
            this.alertaDestino = 'La clave UPP/PSG de destino no se encontró.';
          }
          // Si no existe, aquí puedes abrir el modal:
          // this.mostrarModalUPP = true;
        } else {
          const msgError = 'Error al consultar la API de UPP.';
          if (tipo === 'O') {
            this.alertaOrigen = msgError;
          } else {
            this.alertaDestino = msgError;
          }
        }
      }
    });
  }

  private recolectarErrores(): string[] {
    const errores: string[] = [];

    if (!this.modelo.fechaSolicitud) {
      errores.push('La fecha de solicitud es obligatoria.');
    }

    if (!this.datosUppOrigen || !this.modelo.origen?.trim()) {
      errores.push('Debes consultar y validar una clave UPP/PSG de origen.');
    }

    if (!this.datosUppDestino || !this.modelo.destino?.trim()) {
      errores.push('Debes consultar y validar una clave UPP/PSG de destino.');
    }

    if (!this.mostrarContinuarTramite) {
      return errores;
    }


    const correo = (this.modelo.correoElectronico ?? '').trim();
    const celular = (this.modelo.numeroCelular ?? '').trim();

    if (!correo && !celular) {
      errores.push('Debes capturar al menos un medio de contacto: correo electrónico o número de celular.');
    } else {
      if (correo && !new RegExp(this.patronCorreo).test(correo)) {
        errores.push('El correo electrónico no tiene un formato válido (ej. usuario@ejemplo.com).');
      }
      if (celular && !new RegExp(this.patronCelular).test(celular)) {
        errores.push('El número de celular debe contener exactamente 10 dígitos numéricos.');
      }
    }

    if (!this.modelo.guiaTraslado?.trim()) {
      errores.push('La guía de traslado es obligatoria.');
    }

    if (!this.modelo.folioReemo?.trim()) {
      errores.push('El folio REEMO es obligatorio.');
    }

    if (this.modelo.tipoGanado === null || this.modelo.tipoGanado === undefined) {
      errores.push('Debes seleccionar el tipo de ganado.');
    }

    const hembras = Number(this.modelo.hembrasMovilizar ?? 0);
    const machos = Number(this.modelo.machosMovilizar ?? 0);

    if (hembras < 0 || Number.isNaN(hembras)) {
      errores.push('La cantidad de hembras no puede ser negativa.');
    }
    if (machos < 0 || Number.isNaN(machos)) {
      errores.push('La cantidad de machos no puede ser negativa.');
    }
    if (hembras + machos <= 0) {
      errores.push('Debes indicar al menos un animal entre hembras y machos a movilizar.');
    }

    if (!this.modelo.marcaVehiculo?.trim()) {
      errores.push('La marca del vehículo es obligatoria.');
    }
    if (!this.modelo.placasVehiculo?.trim()) {
      errores.push('El número de placas del vehículo es obligatorio.');
    }
    if (!this.modelo.nombreChofer?.trim()) {
      errores.push('El nombre del chofer es obligatorio.');
    }
    if (!this.modelo.puntosVerificacion?.trim()) {
      errores.push('Los puntos de verificación son obligatorios.');
    }

    if (!this.modelo.certificadoMovilizacion?.trim()) {
      errores.push('El certificado zoosanitario es obligatorio.');
    }
    if (!this.modelo.dictamenTb?.trim()) {
      errores.push('El dictamen negativo de Tb es obligatorio.');
    }
    if (!this.modelo.dictamenBr?.trim()) {
      errores.push('El dictamen negativo de Br es obligatorio.');
    }
    if (!this.modelo.numeroFlejes?.trim()) {
      errores.push('El folio de fleje es obligatorio.');
    }
    if (!this.modelo.factura?.trim()) {
      errores.push('La factura es obligatoria.');
    }
    if (!this.modelo.marcajeCn?.trim()) {
      errores.push('El marcaje CN es obligatorio.');
    }

    return errores;
  }

  habilitarFormularioAltaUPP(): void {
    this.mostrarFormularioAltaUPP = true;
  }

  cerrarModalUPP(): void {
    this.mostrarModalUPP = false;
    this.mostrarFormularioAltaUPP = false;
    this.pestanaModal = 'productor';
  }

  guardarUPP(): void {
    this.cerrarModalUPP();
  }

  guardando = false;
  guardarYContinuar(): void {
    if (this.formSolicitud) {
      Object.values(this.formSolicitud.controls).forEach((control) => {
        control.markAsTouched();
      });
    }

    this.erroresValidacion = this.recolectarErrores();

    if (this.erroresValidacion.length > 0 || this.formSolicitud?.invalid) {
      return;
    }

    const payload: DatosSolicitudInternacion = {
      ...this.modelo,
      fechaCaptura: new Date().toISOString(),
      statusSolicitud: this.modelo.statusSolicitud ?? 1,
      claveUpp: this.modelo.origen,
      nombreSolicitante: this.datosUppOrigen?.nombreProductor ?? this.modelo.nombreSolicitante,
    };

    this.guardando = true;

    this.solicitudService.registrarSolicitud(payload).subscribe({
        next: () => {
          this.guardando = false;
          this.router.navigate(['/carga-documentos']);
        },
        error: (err: HttpErrorResponse) => {
          this.guardando = false;
          console.error('Error al guardar la solicitud:', err);
          this.erroresValidacion = [
            err.error?.mensaje || 'Ocurrió un error al guardar la solicitud. Intenta nuevamente.',
          ];
          this.cdr.detectChanges();
        },
      });
    }

    private calcularMotivoTraslado(): void {
      if (!this.datosUppOrigen || !this.datosUppDestino) {
        this.modelo.motivoTraslado = null;
        this.etiquetaMotivoTraslado = '';
        return;
      }

      const claveOrigen = this.datosUppOrigen.claveUpp?.trim().toUpperCase();
      const claveDestino = this.datosUppDestino.claveUpp?.trim().toUpperCase();

      let tipoClaveOrigen: 'UPP' | 'PSG' = 'UPP';
      let raizClaveOrigen = '';
      if (claveOrigen?.includes('P')) {
        tipoClaveOrigen = 'PSG';
        raizClaveOrigen = claveOrigen.slice(-3);
      }

      let tipoClaveDestino: 'UPP' | 'PSG' = 'UPP';
      let raizClaveDestino = '';
      if (claveDestino?.includes('P')) {
        tipoClaveDestino = 'PSG';
        raizClaveDestino = claveDestino.slice(-3);
      }

      // Regla 1: Origen UPP y Destino UPP
      if (tipoClaveOrigen === 'UPP' && tipoClaveDestino === 'UPP') {
        this.modelo.motivoTraslado = 1;
        this.etiquetaMotivoTraslado = 'REPRODUCCIÓN PIE DE CRÍA';
        return;
      }

      // Aquí irán las siguientes combinaciones con PSG y sus terminaciones (raizClaveOrigen / raizClaveDestino)
      this.modelo.motivoTraslado = null;
      this.etiquetaMotivoTraslado = '';
    }

}
