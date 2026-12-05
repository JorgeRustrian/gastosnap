import { Component, inject, signal } from '@angular/core';
import type { NgForm } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonText,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { receiptOutline } from 'ionicons/icons';

import type { LoginDatos } from '../../models/usuario.model';
import { AuthService } from '../../services/auth.service';
import { AvisosService } from '../../services/avisos.service';

/** Inicio de sesión con un formulario basado en plantilla (ngModel y ngForm). */
@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    FormsModule,
    RouterLink,
    IonContent,
    IonIcon,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonText,
  ],
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly avisos = inject(AvisosService);
  private readonly nav = inject(NavController);

  /** Modelo del formulario: cada campo se enlaza con [(ngModel)]. */
  datos: LoginDatos = { correo: '', password: '' };
  readonly enviando = signal(false);

  constructor() {
    addIcons({ receiptOutline });
  }

  async iniciarSesion(formulario: NgForm): Promise<void> {
    if (formulario.invalid || this.enviando()) {
      return;
    }
    this.enviando.set(true);
    const carga = await this.avisos.cargando('Iniciando sesión...');
    try {
      const usuario = await this.auth.iniciarSesion(this.datos);
      await this.nav.navigateRoot('/gastos');
      await this.avisos.exito(`Bienvenido, ${usuario.nombre}`);
    } catch (error) {
      await this.avisos.errorDePeticion(error);
    } finally {
      await carga.dismiss();
      this.enviando.set(false);
    }
  }
}
