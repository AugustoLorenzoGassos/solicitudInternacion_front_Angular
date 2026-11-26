import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { UppDTO } from "../modelos/uppDTO";

@Injectable({
    providedIn: 'root'
})

export class UppService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7114/api/UPP/ObtenerPorClave';

  obtenerPorClave(clave: string): Observable<UppDTO> {
    return this.http.get<UppDTO>(`${this.apiUrl}/${encodeURIComponent(clave.trim())}`);
  }
}

