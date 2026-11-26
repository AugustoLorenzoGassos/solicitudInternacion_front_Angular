import { Routes } from '@angular/router';
import { Index } from './index';
import { SolicitudInternacionComponent } from './solicitud-internacion/solicitud-internacion';
import { CargaDocumentosComponent } from './carga-documentos/carga-documentos';
import { CierreTramiteComponent } from './cierre-tramite/cierre-tramite';
import { IniciarSesionComponent } from './iniciar-sesion/iniciar-sesion';
import { ListaSolicitudesComponent } from './lista-solicitudes/lista-solicitudes';
import { DictaminarSolicitudComponent } from './dictaminar-solicitud/dictaminar-solicitud';

export const routes: Routes = [
    {path:'',redirectTo:'inicio',pathMatch:'full'},
    {path:'inicio',component:Index},
    {path:'solicitud-internacion', component:SolicitudInternacionComponent},
    {path:'carga-documentos', component: CargaDocumentosComponent },
    {path:'cierre-tramite/:id', component: CierreTramiteComponent},
    {path: 'iniciar-sesion', component: IniciarSesionComponent},
    {path: 'lista-solicitudes',component: ListaSolicitudesComponent},
    {path: 'dictaminar-solicitud/:id', component: DictaminarSolicitudComponent},
    {path:'**', redirectTo:'inicio'}
];
