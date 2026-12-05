import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import type { RefresherCustomEvent, SelectCustomEvent } from '@ionic/angular';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonModal,
  IonRefresher,
  IonRefresherContent,
  IonSelect,
  IonSelectOption,
  IonThumbnail,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  add,
  busOutline,
  ellipsisHorizontalCircleOutline,
  fastFoodOutline,
  filmOutline,
  flashOutline,
  logOutOutline,
  receiptOutline,
  trashOutline,
  walletOutline,
} from 'ionicons/icons';

import { environment } from '../../../environments/environment';
import { CATEGORIAS } from '../../models/gasto.model';
import type { Categoria, Gasto } from '../../models/gasto.model';
import { AuthService } from '../../services/auth.service';
import { AvisosService } from '../../services/avisos.service';
import { GastoService } from '../../services/gasto.service';
import { SesionService } from '../../services/sesion.service';

type Filtro = 'Todas' | Categoria;

/** Icono y clase de color del ion-chip de cada categoría. */
const ESTILO_CATEGORIA: Record<Categoria, { icono: string; clase: string }> = {
  Alimentación: { icono: fastFoodOutline, clase: 'chip-alimentacion' },
  Transporte: { icono: busOutline, clase: 'chip-transporte' },
  Servicios: { icono: flashOutline, clase: 'chip-servicios' },
  Entretenimiento: { icono: filmOutline, clase: 'chip-entretenimiento' },
  Otros: { icono: ellipsisHorizontalCircleOutline, clase: 'chip-otros' },
};

/** Pantalla principal (protegida con authGuard): los gastos del usuario autenticado. */
@Component({
  selector: 'app-gastos',
  templateUrl: './gastos.page.html',
  styleUrls: ['./gastos.page.scss'],
  imports: [
    CurrencyPipe,
    DatePipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonSelect,
    IonSelectOption,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItemSliding,
    IonItem,
    IonItemOptions,
    IonItemOption,
    IonCard,
    IonThumbnail,
    IonChip,
    IonLabel,
    IonFab,
    IonFabButton,
    IonModal,
  ],
})
export class GastosPage {
  private readonly gastoService = inject(GastoService);
  private readonly auth = inject(AuthService);
  private readonly avisos = inject(AvisosService);
  private readonly nav = inject(NavController);

  /** Usuario de la sesión: su nombre va en la barra superior. */
  readonly usuario = inject(SesionService).usuario;
  /** Últimos cuatro dígitos del carné del estudiante. */
  readonly carne = environment.carne.slice(-4);
  readonly categorias = CATEGORIAS;
  readonly iconoRecibo = receiptOutline;

  readonly gastos = signal<Gasto[]>([]);
  readonly cargando = signal(true);
  readonly filtro = signal<Filtro>('Todas');
  /** URL de la foto que se está viendo en grande, o null. */
  readonly fotoAbierta = signal<string | null>(null);

  /** Gastos que se muestran según el filtro de categoría. */
  readonly gastosVisibles = computed(() => {
    const filtro = this.filtro();
    return filtro === 'Todas'
      ? this.gastos()
      : this.gastos().filter((gasto) => gasto.categoria === filtro);
  });

  /** Total de los gastos que se muestran; se suma en centavos para evitar errores de redondeo. */
  readonly total = computed(
    () => this.gastosVisibles().reduce((suma, g) => suma + Math.round(g.monto * 100), 0) / 100,
  );

  constructor() {
    addIcons({ add, logOutOutline, trashOutline, walletOutline });
  }

  /** Ionic lo llama cada vez que se entra a la pantalla, así la lista siempre está al día. */
  ionViewWillEnter(): void {
    void this.cargarGastos();
  }

  async cargarGastos(): Promise<void> {
    this.cargando.set(true);
    const carga = await this.avisos.cargando('Cargando gastos...');
    try {
      this.gastos.set(await this.gastoService.listar());
    } catch (error) {
      await this.avisos.errorDePeticion(error);
    } finally {
      await carga.dismiss();
      this.cargando.set(false);
    }
  }

  /** Recarga al deslizar la lista hacia abajo (ion-refresher). */
  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    try {
      this.gastos.set(await this.gastoService.listar());
    } catch (error) {
      await this.avisos.errorDePeticion(error);
    } finally {
      await evento.target.complete();
    }
  }

  cambiarFiltro(evento: SelectCustomEvent<Filtro>): void {
    this.filtro.set(evento.detail.value);
  }

  estilo(categoria: Categoria): { icono: string; clase: string } {
    return ESTILO_CATEGORIA[categoria];
  }

  nuevoGasto(): void {
    void this.nav.navigateForward('/gastos/nuevo');
  }

  /** Elimina el gasto después de confirmarlo con un ion-alert. */
  async eliminar(gasto: Gasto, deslizable: IonItemSliding): Promise<void> {
    await deslizable.close();
    const confirmado = await this.avisos.confirmar(
      'Eliminar gasto',
      `¿Eliminar "${gasto.descripcion}" de Q${gasto.monto.toFixed(2)}? ` +
        'Esta acción no se puede deshacer.',
      'Eliminar',
      true,
    );
    if (!confirmado) {
      return;
    }
    const carga = await this.avisos.cargando('Eliminando...');
    try {
      await this.gastoService.eliminar(gasto.id);
      this.gastos.update((lista) => lista.filter((g) => g.id !== gasto.id));
      await this.avisos.exito('Gasto eliminado');
    } catch (error) {
      await this.avisos.errorDePeticion(error);
    } finally {
      await carga.dismiss();
    }
  }

  async cerrarSesion(): Promise<void> {
    const confirmado = await this.avisos.confirmar(
      'Cerrar sesión',
      '¿Quieres salir de tu cuenta?',
      'Salir',
    );
    if (!confirmado) {
      return;
    }
    await this.auth.cerrarSesion();
    await this.nav.navigateRoot('/login');
    await this.avisos.exito('Sesión cerrada');
  }
}
