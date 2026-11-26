import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SolicitudInternacion } from '../servicios/solicitud-internacion';

@Component({
  imports: [],
  selector: 'app-index',
  styleUrl: './index.css',
  templateUrl: './index.html',
})

export class Index implements OnInit {

  private router = inject(Router);
  private solicitudService = inject(SolicitudInternacion);

  ngOnInit(): void {
    this.solicitudService.limpiarSolicitud();
  }  

  continuar(): void {
    this.router.navigate(['/solicitud-internacion']);
  }

  iniciarSesion(): void{
    this.router.navigate(['/iniciar-sesion']);
  }

}

