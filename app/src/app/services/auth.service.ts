import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';
import type { ApiResponse } from '../models/api-response.model';
import type { LoginDatos, LoginRespuesta, RegistroDatos, Usuario } from '../models/usuario.model';

import { SesionService } from './sesion.service';

/** Registro, inicio y cierre de sesión contra el backend. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly sesion = inject(SesionService);
  private readonly url = `${environment.apiUrl}/auth`;

  /** POST /auth/registro: crea la cuenta; para entrar hay que iniciar sesión después. */
  async registrar(datos: RegistroDatos): Promise<Usuario> {
    const respuesta = await firstValueFrom(
      this.http.post<ApiResponse<Usuario>>(`${this.url}/registro`, datos),
    );
    return respuesta.body;
  }

  /** POST /auth/login: si las credenciales son correctas, guarda el token y el usuario. */
  async iniciarSesion(datos: LoginDatos): Promise<Usuario> {
    const respuesta = await firstValueFrom(
      this.http.post<ApiResponse<LoginRespuesta>>(`${this.url}/login`, datos),
    );
    const { token, usuario } = respuesta.body;
    await this.sesion.guardar(token, usuario);
    return usuario;
  }

  cerrarSesion(): Promise<void> {
    return this.sesion.borrar();
  }
}
