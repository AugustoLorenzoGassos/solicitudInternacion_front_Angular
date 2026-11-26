export interface LoginRequestDto {
  usuario: string;
  password: string;
}

export enum EstadoLogin {
  Ok = 1,
  UsuarioNoExiste = 2,
  PasswordIncorrecto = 3
}

export interface ResultadoLoginDto {
  estado: EstadoLogin;
  mensaje: string;
  usuarioId?: string;
  nombreUsuario?: string;
  rol?: string;
  rolNombre?: string;
}
