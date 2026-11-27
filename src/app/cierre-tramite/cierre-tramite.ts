import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import * as QRCode from 'qrcode';
import { SolicitudInternacion } from '../servicios/solicitud-internacion';
import { DatosCierreTramite } from '../modelos/datos-cierre-tramite';

@Component({
  imports: [CommonModule],
  selector: 'app-cierre-tramite',
  standalone: true,
  styleUrl: './cierre-tramite.css',
  templateUrl: './cierre-tramite.html',
})


export class CierreTramiteComponent {
private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly solicitudService = inject(SolicitudInternacion);
  private readonly cdr = inject(ChangeDetectorRef);

  @ViewChild('qrCanvas') qrCanvas!: ElementRef<HTMLCanvasElement>;

  idSolicitud = 0;
  datos: DatosCierreTramite | null = null;
  cargando = true;
  errorMensaje = '';

  ngOnInit(): void {
    const idRuta = Number(this.route.snapshot.paramMap.get('id'));
    this.idSolicitud =
      idRuta || this.solicitudService.datos().idSolicitudInternacion || 0;

    if (!this.idSolicitud) {
      this.router.navigate(['/inicio']);
      return;
    }

    this.cargarResumen();
  }

  cargarResumen(): void {
    this.solicitudService.obtenerCierreTramitePublico(this.idSolicitud).subscribe({
      next: (res) => {
        this.datos = res;
        this.cargando = false;
        this.cdr.detectChanges();
        this.generarQR();
      },
      error: (err) => {
        this.cargando = false;
        this.errorMensaje =
          err.error?.mensaje || 'No se pudo cargar el resumen de la solicitud.';
        this.cdr.detectChanges();
      },
    });
  }

  generarQR(): void {
    if (!this.qrCanvas) return;

    // URL dinámica de seguimiento usando el origen actual de la app Angular
    const urlSeguimiento = `${window.location.origin}/seguimiento/${this.idSolicitud}`;

    QRCode.toCanvas(
      this.qrCanvas.nativeElement,
      urlSeguimiento,
      {
        width: 140,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      },
      (error) => {
        if (error) console.error('Error al generar código QR:', error);
      }
    );
  }

  iniciarNuevoTramite(): void {
    // Limpia el estado del signal si tienes un método reset, y navega al inicio
    this.solicitudService.limpiarSolicitud();
    this.router.navigate(['/inicio']);
  }

}
