import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../servicios/auth-usuario';
import { EstadoLogin, LoginRequestDto, ResultadoLoginDto } from '../modelos/usuario-modelo';
import { ListaSolicitudesComponent } from '../lista-solicitudes/lista-solicitudes';

@Component({
  imports: [FormsModule],
  selector: 'app-iniciar-sesion',
  styleUrl: './iniciar-sesion.css',
  templateUrl: './iniciar-sesion.html',
  standalone: true
})

export class IniciarSesionComponent {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  usuario = '';
  password = '';
  recordarme = false;

  cargando = signal(false);
  mensajeError = signal<string | null>(null);
  claseAlerta = signal<string>('alert alert-danger');

validar(): void {
    this.mensajeError.set(null);

    const usuarioLimpio = this.usuario.trim();
    const passwordLimpia = this.password;

    if (!usuarioLimpio || !passwordLimpia.trim()) {
      this.claseAlerta.set('alert alert-warning');
      this.mensajeError.set('Debe proporcionar un usuario y contraseña para iniciar sesión.');
      return;
    }

    this.cargando.set(true);

    this.authService.login({ usuario: usuarioLimpio, password: passwordLimpia }).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigate(['/lista-solicitudes']); // ajusta a tu ruta de inicio o solicitud
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        const body = err.error as ResultadoLoginDto | null;

        if (err.status === 404 || body?.estado === EstadoLogin.UsuarioNoExiste) {
          this.claseAlerta.set('alert alert-warning');
          this.mensajeError.set(body?.mensaje || 'El usuario no se encuentra registrado.');
        } else if (err.status === 401 || body?.estado === EstadoLogin.PasswordIncorrecto) {
          this.claseAlerta.set('alert alert-danger');
          this.mensajeError.set(body?.mensaje || 'La contraseña ingresada es incorrecta.');
        } else {
          this.claseAlerta.set('alert alert-danger');
          this.mensajeError.set('Ocurrió un error al intentar iniciar sesión. Intente nuevamente.');
        }
      }
    });
  }

}
