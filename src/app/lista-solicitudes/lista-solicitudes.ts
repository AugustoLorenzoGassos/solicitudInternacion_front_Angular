import { Component, inject, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../servicios/auth-usuario';
import { observableToBeFn } from 'rxjs/internal/testing/TestScheduler';
import { Observable } from 'rxjs';
import { SolicitudInternacion } from '../servicios/solicitud-internacion';
import { IlistaSolicitudes } from '../modelos/solicitud-internacion-modelo';

@Component({
  imports: [FormsModule, CommonModule, DatePipe],
  selector: 'app-lista-solicitudes',
  styleUrl: './lista-solicitudes.css',
  templateUrl: './lista-solicitudes.html',
})

export class ListaSolicitudesComponent {

  private readonly solicitudesService = inject(SolicitudInternacion);
  private router = inject(Router);

  readonly solicitudes = signal<IlistaSolicitudes[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  readonly paginaActual = signal(1);
  readonly tamanoPagina = signal(10);

  readonly totalPaginas = computed(() => {
    const total = this.solicitudes().length;
    return Math.max(1, Math.ceil(total / this.tamanoPagina()));
  });

  readonly paginas = computed(() => {
    return Array.from({ length: this.totalPaginas() }, (_, i) => i + 1);
  });

  readonly solicitudesPaginadas = computed(() => {
    const inicio = (this.paginaActual() - 1) * this.tamanoPagina();
    const fin = inicio + this.tamanoPagina();
    return this.solicitudes().slice(inicio, fin);
  });

  ngOnInit(): void {
    this.cargarListaSolicitudes();
  }

  cargarListaSolicitudes(): void {

  this.cargando.set(true);
    this.error.set(null);    

    this.solicitudesService.obtenerListaSolicitudes().subscribe({
      next: (lista) =>{
        this.solicitudes.set(lista);
        this.paginaActual.set(1);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al cargar lista de solicitudes:', err);
        this.error.set('No se pudieron cargar las solicitudes.');
        this.cargando.set(false);        
      },
    });
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas() && pagina !== this.paginaActual()) {
      this.paginaActual.set(pagina);
    }
  }

  cambiarTamanoPagina(nuevoTamano: number): void {
    this.tamanoPagina.set(nuevoTamano);
    this.paginaActual.set(1);
  }

  obtenerClaseBadge(estatus: string | null): string {
    switch (estatus) {
      case 'Enviada':
        return 'text-primary';
      case 'En revisión':
        return 'text-warning';
      case 'Cerrada':
      case 'Concluida':
        return 'text-success';
      case 'Rechazada':
      case 'Cancelada':
        return 'text-danger';
      default:
        return 'text-secondary';
    }
  }  

  mostrarSolicitud(idsolicitud:number | 0): void {
    this.router.navigate(['/dictaminar-solicitud', idsolicitud]);
  }

}
