export interface DatosSolicitudInternacion{
    idSolicitudInternacion: number | null;
    fechaSolicitud?: Date | string;
    origen: string;
    destino: string;
    correoElectronico:string;
    numeroCelular:string;
    motivoTraslado:number | null;
    descMotivoTraslado: string;
    guiaTraslado: string;
    folioReemo:string;
    tipoGanado:number | null;
    descTipoGanado: string;
    hembrasMovilizar:number | null;
    machosMovilizar: number | null;
    marcaVehiculo:string;
    placasVehiculo:string;
    nombreChofer:string;
    puntosVerificacion:string;
    certificadoMovilizacion:string;
    dictamenTb:string;
    dictamenBr:string;
    numeroFlejes:string;
    factura:string;
    marcajeCn:string;
    fechaCaptura?:Date | string;
    statusSolicitud:number | null;
    idUsuario:string;
    fechaRecepcion?:Date | string;
    fechaInicioAtencion?:Date | string;
    fechaCierreAtencion?:Date | string
    motivoRechazo:number | null;
    observaciones:string;
    nombreSolicitante: string;
    claveUpp:string;
}

export function crearSolicitudInternacionVacia(): DatosSolicitudInternacion {
  return {
    idSolicitudInternacion: null,
    fechaSolicitud: undefined,
    origen: '',
    destino: '',
    correoElectronico: '',
    numeroCelular: '',
    motivoTraslado: null,
    descMotivoTraslado: '',
    guiaTraslado: '',
    folioReemo: '',
    tipoGanado: null,
    descTipoGanado: '',
    hembrasMovilizar: 0,
    machosMovilizar: 0,
    marcaVehiculo: '',
    placasVehiculo: '',
    nombreChofer: '',
    puntosVerificacion: '',
    certificadoMovilizacion: '',
    dictamenTb: '',
    dictamenBr: '',
    numeroFlejes: '',
    factura: '',
    marcajeCn: '',
    fechaCaptura: undefined,
    statusSolicitud: null,
    idUsuario: '',
    fechaRecepcion: undefined,
    fechaInicioAtencion: undefined,
    fechaCierreAtencion: undefined,
    motivoRechazo: null,
    observaciones: '',
    nombreSolicitante: '',
    claveUpp: ''
  };
}

export interface IlistaSolicitudes {
  idSolicitudInternacion: number;
  fechaSolicitud: Date | null;
  origen: string | null;
  destino: string | null;
  certificadoMovilizacion: string | null;
  nombreSolicitante: string | null;
  descTipoGanado: string | null;
  descMotivoTraslado: string | null;
  descStatusSolicitud: string | null;
  totalDocumentos: number;
}

export interface DocumentoDictamenPayload {
  idSolicitudInternacionDocumento: number;
  statusDocumento: boolean;
}

export interface DictamenSolicitudPayload {
  statusSolicitud: number;
  observaciones: string | null;
  fechaCierre: string;
  documentos: DocumentoDictamenPayload[];
}
