import { Injectable, inject, signal  } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { 
    DatosSolicitudInternacion, 
    crearSolicitudInternacionVacia,
    IlistaSolicitudes,
    DictamenSolicitudPayload
} from '../modelos/solicitud-internacion-modelo';
import { DatosCierreTramite } from '../modelos/datos-cierre-tramite';

@Injectable({providedIn:'root'})
export class SolicitudInternacion {

    private http = inject(HttpClient);
    private readonly apiUrl = 'https://localhost:7114/api/SolicitudInternacion';

    datos = signal<DatosSolicitudInternacion>(crearSolicitudInternacionVacia());

    guardarDatosEnEstado(nuevosDatos: DatosSolicitudInternacion): void {
        this.datos.set({ ...nuevosDatos });
    }
    
    registrarSolicitud(solicitud: DatosSolicitudInternacion): Observable<DatosSolicitudInternacion> {
        return this.http.post<DatosSolicitudInternacion>(this.apiUrl, solicitud).pipe(
            tap((respuesta) => {
                // Actualiza el signal con la respuesta de la API (incluyendo el idSolicitudInternacion generado)
                this.datos.set({ ...solicitud, ...respuesta });
            })
        );
    }
    
    limpiarSolicitud(): void {
        this.datos.set(crearSolicitudInternacionVacia());
    }

    obtenerCierreTramite(id: number): Observable<DatosCierreTramite> {
        return this.http.get<DatosCierreTramite>(`${this.apiUrl}/CerrarTramite/${id}`);
    }
    
    obtenerCierreTramitePublico(id: number): Observable<DatosCierreTramite> {
    return this.http.get<DatosCierreTramite>(
        `${this.apiUrl}/CerrarTramitePublico/${id}`
    );
    }    

    obtenerListaSolicitudes():Observable<IlistaSolicitudes[]> {
        return this.http.get<IlistaSolicitudes[]>(`${this.apiUrl}/lista-solicitudes`, { withCredentials: true });
    }
    
    obtenerSolicitudPorId(id: number): Observable<DatosSolicitudInternacion> {
        return this.http.get<DatosSolicitudInternacion>(`${this.apiUrl}/ObtenerSolicitud/${id}`, { withCredentials: true });
    }    

    dictaminarSolicitud(idSolicitud: number, payload: DictamenSolicitudPayload) {
    return this.http.patch<{ mensaje: string }>(
        `https://localhost:7114/api/SolicitudInternacion/dictaminar/${idSolicitud}`, // Ajusta el nombre del controlador si varía
        payload
    );
    }

}   
