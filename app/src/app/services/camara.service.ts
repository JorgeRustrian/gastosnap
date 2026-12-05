import { Injectable } from '@angular/core';
import { Camera, CameraErrorCode, EncodingType } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

/** Foto reducida, lista para mostrarse (vistaPrevia) y para enviarse al backend (archivo). */
export interface FotoRecibo {
  vistaPrevia: string;
  archivo: Blob;
  ancho: number;
  alto: number;
}

export type ResultadoFoto =
  { estado: 'lista'; foto: FotoRecibo } | { estado: 'cancelada' } | { estado: 'sin-permiso' };

/** Toma la fotografía del recibo con la cámara del dispositivo usando @capacitor/camera. */
@Injectable({ providedIn: 'root' })
export class CamaraService {
  async tomarFotoRecibo(): Promise<ResultadoFoto> {
    // 1. Permiso de cámara: se revisa y, si todavía no lo dio, se le pide al usuario
    if (!(await this.tienePermiso())) {
      return { estado: 'sin-permiso' };
    }

    try {
      // 2. Se reduce la foto antes de enviarla: JPEG al 60 % de calidad y máximo 1280 px
      //    (se conserva la proporción). En Android, el plugin entrega esa versión reducida
      //    en "thumbnail" (Base64); "webPath" apunta al archivo original sin reducir.
      const resultado = await Camera.takePhoto({
        quality: 60,
        targetWidth: 1280,
        targetHeight: 1280,
        correctOrientation: true,
        encodingType: EncodingType.JPEG,
        saveToGallery: false,
      });
      if (!resultado.thumbnail) {
        throw new Error('La cámara no devolvió la fotografía');
      }

      // 3. Se convierte a Blob para enviarla al backend en el formulario multipart
      const vistaPrevia = `data:image/jpeg;base64,${resultado.thumbnail}`;
      const archivo = await (await fetch(vistaPrevia)).blob();
      const { ancho, alto } = await this.medir(vistaPrevia);
      return { estado: 'lista', foto: { vistaPrevia, archivo, ancho, alto } };
    } catch (error) {
      const codigo = (error as { code?: string }).code;
      if (codigo === CameraErrorCode.TakePhotoCancelled) {
        return { estado: 'cancelada' };
      }
      if (codigo === CameraErrorCode.CameraPermissionDenied) {
        return { estado: 'sin-permiso' };
      }
      throw error;
    }
  }

  private async tienePermiso(): Promise<boolean> {
    // En el navegador (ionic serve) no hay permisos que pedir
    if (!Capacitor.isNativePlatform()) {
      return true;
    }
    const actual = await Camera.checkPermissions();
    if (actual.camera === 'granted') {
      return true;
    }
    const respuesta = await Camera.requestPermissions({ permissions: ['camera'] });
    return respuesta.camera === 'granted';
  }

  /** Ancho y alto en píxeles de la imagen reducida. */
  private async medir(src: string): Promise<{ ancho: number; alto: number }> {
    const imagen = new Image();
    imagen.src = src;
    await imagen.decode();
    return { ancho: imagen.naturalWidth, alto: imagen.naturalHeight };
  }
}
