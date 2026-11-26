// auth.service.ts
import { inject, Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { EstadoLogin, LoginRequestDto, ResultadoLoginDto } from '../modelos/usuario-modelo';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7114/api/Usuario'; // ajusta tu puerto
  private readonly storageKey = 'sesion_solicitud_internacion';

  private readonly _usuarioActual = signal<ResultadoLoginDto | null>(this.cargarSesion());

  readonly usuarioActual = this._usuarioActual.asReadonly();
  readonly estaAutenticado = computed(() => this._usuarioActual() !== null);

  login(credenciales: LoginRequestDto): Observable<ResultadoLoginDto> {
    return this.http.post<ResultadoLoginDto>(`${this.apiUrl}/validar-usuario`, credenciales, { withCredentials: true }).pipe(
      tap((respuesta) => {
        if (respuesta.estado === EstadoLogin.Ok) {
          this.guardarSesion(respuesta);
        } else {
          this.cerrarSesion();
        }
      }),
      catchError((error: HttpErrorResponse) => {
        this.cerrarSesion();
        return throwError(() => error);
      })
    );
  }

  guardarSesion(sesion: ResultadoLoginDto): void {
    this._usuarioActual.set(sesion);
    sessionStorage.setItem(this.storageKey, JSON.stringify(sesion));
  }

  cerrarSesion(): void {
    this._usuarioActual.set(null);
    sessionStorage.removeItem(this.storageKey);
  }

  private cargarSesion(): ResultadoLoginDto | null {
    const raw = sessionStorage.getItem(this.storageKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as ResultadoLoginDto;
    } catch {
      sessionStorage.removeItem(this.storageKey);
      return null;
    }
  }

}
