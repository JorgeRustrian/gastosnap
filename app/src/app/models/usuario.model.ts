/** Usuario tal como lo devuelve el backend (nunca incluye la contraseña). */
export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
}

/** Datos que se envían a POST /auth/registro. */
export interface RegistroDatos {
  nombre: string;
  correo: string;
  password: string;
}

/** Datos que se envían a POST /auth/login. */
export interface LoginDatos {
  correo: string;
  password: string;
}

/** Respuesta del login: el token JWT y los datos del usuario. */
export interface LoginRespuesta {
  token: string;
  usuario: Usuario;
}
