export interface DatosCierreTramite {
  solicitud: {
    idSolicitudInternacion: number;
    origen: string;
    destino: string;
    correoElectronico: string;
    numeroCelular: string;
    motivoTraslado?: string;
    guiaTraslado?: string;
    reemo?: string;
  };
  productor: {
    nombreProductor: string;
    apellidoPaternoProductor: string;
    apellidoMaternoProductor: string;
    nombreMunicipio: string;
    nombreLocalidad: string;
  };
  productorDestino: {
    nombreProductor: string;
    apellidoPaternoProductor: string;
    apellidoMaternoProductor: string;
    nombreMunicipio: string;
    nombreLocalidad: string;
  };
}
