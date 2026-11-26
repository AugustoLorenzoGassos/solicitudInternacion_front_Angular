import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CatalogoDocumento {
  idDocumento: number;
  descDocumento: string;
}

export interface DocumentoCargado {
  idSolicitudInternacionDocumento: number;
  idDocumento: number | null;
  nombreDocumento: string | null;
  tipoMime: string | null;
  observaciones: string | null;
  tipoDocumento: string | null;
  fechaCarga: string | null;
  statusDocumento: boolean | null;
}

@Injectable({
  providedIn: 'root',
})
export class SolicitudDocumentosService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7114/api/SolicitudInternacionDocumentos';

  obtenerCatalogo(idSolicitud: number): Observable<CatalogoDocumento[]> {
    return this.http.get<CatalogoDocumento[]>(`${this.apiUrl}/Catalogo/${idSolicitud}`);
  }

  obtenerCargados(idSolicitud: number): Observable<DocumentoCargado[]> {
    return this.http.get<DocumentoCargado[]>(`${this.apiUrl}/Cargados/${idSolicitud}`);
  }

  subirDocumento(
    archivo: File,
    idDocumento: number,
    idSolicitud: number,
    observaciones: string
  ): Observable<{ mensaje: string }> {
    const formData = new FormData();
    formData.append('archivo', archivo);
    formData.append('idDocumento', idDocumento.toString());
    formData.append('idSolicitud', idSolicitud.toString());
    formData.append('observaciones', observaciones ?? '');

    return this.http.post<{ mensaje: string }>(`${this.apiUrl}/Subir`, formData);
  }
}
