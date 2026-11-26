import { Component, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './servicios/auth-usuario';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App {

  protected readonly title = signal('proyecto-final');

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly usuario = this.authService.usuarioActual;
  readonly estaAutenticado = this.authService.estaAutenticado

  readonly nombreUsuario = computed(() => this.usuario()?.nombreUsuario ?? 'Invitado');
  readonly rolUsuario = computed(() => this.usuario()?.rolNombre ?? '');  

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/iniciar-sesion']); // ajusta a tu ruta de login
  }

}
