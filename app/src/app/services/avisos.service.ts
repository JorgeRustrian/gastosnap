import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { alertCircleOutline, checkmarkCircleOutline } from 'ionicons/icons';

/**
 * Avisos al usuario: indicador de carga (ion-loading), mensajes de éxito o de
 * error (ion-toast) y confirmaciones (ion-alert).
 */
@Injectable({ providedIn: 'root' })
export class AvisosService {
  private readonly loadingCtrl = inject(LoadingController);
  private readonly toastCtrl = inject(ToastController);
  private readonly alertCtrl = inject(AlertController);

  /** Muestra un ion-loading; quien lo pide lo cierra con dismiss(). */
  async cargando(mensaje: string): Promise<HTMLIonLoadingElement> {
    const carga = await this.loadingCtrl.create({ message: mensaje });
    await carga.present();
    return carga;
  }

  exito(mensaje: string): Promise<void> {
    return this.toast(mensaje, 'primary', checkmarkCircleOutline);
  }

  error(mensaje: string): Promise<void> {
    return this.toast(mensaje, 'danger', alertCircleOutline);
  }

  /** Muestra el mensaje que mandó el backend, o uno según el tipo de error. */
  async errorDePeticion(error: unknown): Promise<void> {
    // Un 401 en una ruta protegida ya lo atiende el interceptor (sesión vencida)
    if (
      error instanceof HttpErrorResponse &&
      error.status === 401 &&
      !error.url?.includes('/auth/')
    ) {
      return;
    }
    await this.error(this.mensajeDeError(error));
  }

  /**
   * ion-alert con "Cancelar" y una opción para confirmar; devuelve true si se confirmó.
   * Con peligro = true el botón de confirmar se muestra en rojo (por ejemplo, para eliminar).
   */
  async confirmar(
    titulo: string,
    mensaje: string,
    textoConfirmar: string,
    peligro = false,
  ): Promise<boolean> {
    const alerta = await this.alertCtrl.create({
      header: titulo,
      message: mensaje,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: textoConfirmar, role: 'confirm', cssClass: peligro ? 'boton-peligro' : undefined },
      ],
    });
    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    return role === 'confirm';
  }

  /** ion-alert informativo con un solo botón. */
  async informar(titulo: string, mensaje: string): Promise<void> {
    const alerta = await this.alertCtrl.create({
      header: titulo,
      message: mensaje,
      buttons: ['Entendido'],
    });
    await alerta.present();
    await alerta.onDidDismiss();
  }

  private mensajeDeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'No se pudo conectar con el servidor';
      }
      const mensaje = (error.error as { message?: string } | null)?.message;
      if (mensaje) {
        return mensaje;
      }
    }
    return 'Ocurrió un error inesperado';
  }

  private async toast(mensaje: string, color: 'primary' | 'danger', icono: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      color,
      icon: icono,
      duration: 2500,
    });
    await toast.present();
  }
}
