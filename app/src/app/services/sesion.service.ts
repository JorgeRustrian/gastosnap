import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

import type { Usuario } from '../models/usuario.model';

const CLAVE_TOKEN = 'token';
const CLAVE_USUARIO = 'usuario';

/**
 * Guarda la sesión de forma persistente con Capacitor Preferences, así sigue
 * abierta aunque se cierre la aplicación. También la mantiene en memoria para
 * no leer el almacenamiento en cada petición.
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly token = signal<string | null>(null);
  private readonly usuarioActual = signal<Usuario | null>(null);
  private carga?: Promise<void>;

  /** Usuario que inició sesión; la barra superior muestra su nombre. */
  readonly usuario = this.usuarioActual.asReadonly();

  /** Devuelve el token guardado (o null). Solo lee Preferences la primera vez. */
  async obtenerToken(): Promise<string | null> {
    await (this.carga ??= this.leerPreferences());
    return this.token();
  }

  async guardar(token: string, usuario: Usuario): Promise<void> {
    await Preferences.set({ key: CLAVE_TOKEN, value: token });
    await Preferences.set({ key: CLAVE_USUARIO, value: JSON.stringify(usuario) });
    this.token.set(token);
    this.usuarioActual.set(usuario);
    this.carga = Promise.resolve();
  }

  async borrar(): Promise<void> {
    await Preferences.remove({ key: CLAVE_TOKEN });
    await Preferences.remove({ key: CLAVE_USUARIO });
    this.token.set(null);
    this.usuarioActual.set(null);
    this.carga = Promise.resolve();
  }

  private async leerPreferences(): Promise<void> {
    const token = await Preferences.get({ key: CLAVE_TOKEN });
    const usuario = await Preferences.get({ key: CLAVE_USUARIO });
    this.token.set(token.value);
    this.usuarioActual.set(usuario.value ? (JSON.parse(usuario.value) as Usuario) : null);
  }
}
