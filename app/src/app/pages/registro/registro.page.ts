import { Component, inject, signal } from '@angular/core';
import type { NgForm } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonInputPasswordToggle,
  IonText,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';

import { AuthService } from '../../services/auth.service';
import { AvisosService } from '../../services/avisos.service';
import { ContrasenasIgualesDirective } from '../../validators/contrasenas-iguales.directive';

/** Registro de usuario con un formulario basado en plantilla (ngModel y ngForm). */
@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  styleUrls: ['./registro.page.scss'],
  imports: [
    FormsModule,
    ContrasenasIgualesDirective,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonText,
  ],
})
export class RegistroPage {
  private readonly auth = inject(AuthService);
  private readonly avisos = inject(AvisosService);
  private readonly nav = inject(NavController);

  /** Modelo del formulario; la confirmación solo se usa para validar, no se envía. */
  datos = { nombre: '', correo: '', password: '', confirmacion: '' };
  readonly enviando = signal(false);

  async registrar(formulario: NgForm): Promise<void> {
    if (formulario.invalid || this.enviando()) {
      return;
    }
    this.enviando.set(true);
    const carga = await this.avisos.cargando('Creando la cuenta...');
    try {
      const { nombre, correo, password } = this.datos;
      await this.auth.registrar({ nombre, correo, password });
      await this.nav.navigateBack('/login');
      await this.avisos.exito('Cuenta creada, ahora inicia sesión');
    } catch (error) {
      await this.avisos.errorDePeticion(error);
    } finally {
      await carga.dismiss();
      this.enviando.set(false);
    }
  }
}
