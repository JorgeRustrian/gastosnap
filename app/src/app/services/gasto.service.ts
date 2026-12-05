import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';
import type { ApiResponse } from '../models/api-response.model';
import type { Gasto, NuevoGasto } from '../models/gasto.model';

/** Endpoints de gastos. El token lo agrega el interceptor, no hace falta ponerlo aquí. */
@Injectable({ providedIn: 'root' })
export class GastoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/gastos`;

  /** GET /gastos: los gastos del usuario autenticado, del más reciente al más antiguo. */
  async listar(): Promise<Gasto[]> {
    const respuesta = await firstValueFrom(this.http.get<ApiResponse<Gasto[]>>(this.url));
    return respuesta.body;
  }

  /** POST /gastos: envía el gasto como multipart/form-data, con la foto del recibo si la hay. */
  async crear(datos: NuevoGasto, foto: Blob | null): Promise<Gasto> {
    const formulario = new FormData();
    formulario.append('descripcion', datos.descripcion);
    formulario.append('monto', String(datos.monto));
    formulario.append('categoria', datos.categoria);
    formulario.append('fecha', datos.fecha);
    formulario.append('nota', datos.nota);
    if (foto) {
      formulario.append('foto', foto, 'recibo.jpg');
    }
    const respuesta = await firstValueFrom(
      this.http.post<ApiResponse<Gasto>>(this.url, formulario),
    );
    return respuesta.body;
  }

  /** DELETE /gastos/:id: el backend solo lo borra si es del usuario del token. */
  async eliminar(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<ApiResponse<null>>(`${this.url}/${id}`));
  }
}
