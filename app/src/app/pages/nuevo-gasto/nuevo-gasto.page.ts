import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonDatetime,
  IonDatetimeButton,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonModal,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cameraOutline, cameraReverseOutline, trashOutline } from 'ionicons/icons';

import { CATEGORIAS, MONTO_CON_FOTO } from '../../models/gasto.model';
import type { Categoria } from '../../models/gasto.model';
import { AvisosService } from '../../services/avisos.service';
import { CamaraService } from '../../services/camara.service';
import type { FotoRecibo } from '../../services/camara.service';
import { GastoService } from '../../services/gasto.service';
import {
  fechaDeHoy,
  fechaNoFutura,
  mayorQueCero,
  maximoDosDecimales,
} from '../../validators/gasto.validators';

type CampoConMensaje = 'descripcion' | 'monto' | 'categoria' | 'fecha' | 'nota';

/** Mensaje de cada campo según el validador que falló. */
const MENSAJES: Record<CampoConMensaje, Record<string, string>> = {
  descripcion: {
    required: 'La descripción es obligatoria.',
    minlength: 'La descripción debe tener al menos 3 caracteres.',
    maxlength: 'La descripción no puede pasar de 50 caracteres.',
  },
  monto: {
    required: 'El monto es obligatorio.',
    mayorQueCero: 'El monto debe ser mayor que 0.',
    decimales: 'El monto puede tener como máximo 2 decimales.',
  },
  categoria: {
    required: 'Selecciona una categoría.',
  },
  fecha: {
    required: 'La fecha es obligatoria.',
    fechaFutura: 'La fecha no puede ser futura.',
  },
  nota: {
    required: 'La nota es obligatoria cuando la categoría es Otros.',
    maxlength: 'La nota no puede pasar de 150 caracteres.',
  },
};

/**
 * Registro de un gasto con un formulario reactivo (FormBuilder, FormGroup,
 * FormControl y Validators).
 */
@Component({
  selector: 'app-nuevo-gasto',
  templateUrl: './nuevo-gasto.page.html',
  styleUrls: ['./nuevo-gasto.page.scss'],
  imports: [
    ReactiveFormsModule,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonItem,
    IonLabel,
    IonDatetimeButton,
    IonModal,
    IonDatetime,
    IonTextarea,
    IonButton,
    IonIcon,
    IonText,
  ],
})
export class NuevoGastoPage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly gastoService = inject(GastoService);
  private readonly camara = inject(CamaraService);
  private readonly avisos = inject(AvisosService);
  private readonly nav = inject(NavController);

  readonly categorias = CATEGORIAS;

  readonly formulario = this.fb.group({
    descripcion: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    monto: this.fb.control<number | null>(null, [
      Validators.required,
      mayorQueCero,
      maximoDosDecimales,
    ]),
    categoria: this.fb.control<Categoria | ''>('', Validators.required),
    fecha: [fechaDeHoy(), [Validators.required, fechaNoFutura]],
    nota: ['', Validators.maxLength(150)],
    // La foto no tiene un campo en pantalla: se llena al tomarla con la cámara
    foto: this.fb.control<FotoRecibo | null>(null),
  });

  /** Vista previa de la foto (signal: la pantalla se actualiza al volver de la cámara). */
  readonly foto = signal<FotoRecibo | null>(null);
  readonly guardando = signal(false);

  private readonly monto = toSignal(this.formulario.controls.monto.valueChanges, {
    initialValue: null,
  });
  private readonly categoria = toSignal(this.formulario.controls.categoria.valueChanges, {
    initialValue: '',
  });
  readonly fotoObligatoria = computed(() => (this.monto() ?? 0) >= MONTO_CON_FOTO);
  readonly notaObligatoria = computed(() => this.categoria() === 'Otros');

  constructor() {
    addIcons({ cameraOutline, cameraReverseOutline, trashOutline });

    // Validación condicional: la nota es obligatoria solo si la categoría es "Otros"
    const nota = this.formulario.controls.nota;
    this.formulario.controls.categoria.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((categoria) => {
        if (categoria === 'Otros') {
          nota.addValidators(Validators.required);
        } else {
          nota.removeValidators(Validators.required);
        }
        nota.updateValueAndValidity();
      });

    // Regla del monto: desde Q100.00 la foto del recibo es obligatoria
    const foto = this.formulario.controls.foto;
    this.formulario.controls.monto.valueChanges.pipe(takeUntilDestroyed()).subscribe((monto) => {
      if (monto !== null && monto >= MONTO_CON_FOTO) {
        foto.addValidators(Validators.required);
      } else {
        foto.removeValidators(Validators.required);
      }
      foto.updateValueAndValidity();
    });
  }

  /** Mensaje del primer error del campo, solo cuando ya fue tocado (touched). */
  error(campo: CampoConMensaje): string | null {
    const control = this.formulario.controls[campo];
    if (!control.touched || !control.errors) {
      return null;
    }
    const tipo = Object.keys(control.errors)[0];
    return MENSAJES[campo][tipo] ?? 'El valor no es válido.';
  }

  /** El ion-datetime está dentro de un modal: se marca como tocado al elegir la fecha. */
  fechaElegida(): void {
    this.formulario.controls.fecha.markAsTouched();
  }

  async tomarFoto(): Promise<void> {
    try {
      const resultado = await this.camara.tomarFotoRecibo();
      if (resultado.estado === 'lista') {
        this.ponerFoto(resultado.foto);
      } else if (resultado.estado === 'sin-permiso') {
        await this.avisos.informar(
          'Permiso de cámara denegado',
          'GastoSnap necesita la cámara para tomar la foto del recibo. ' +
            'Puedes darle permiso en Ajustes > Aplicaciones > GastoSnap > Permisos.',
        );
      }
    } catch {
      await this.avisos.error('No se pudo tomar la fotografía');
    }
  }

  quitarFoto(): void {
    this.ponerFoto(null);
  }

  async guardar(): Promise<void> {
    if (this.formulario.invalid || this.guardando()) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    const carga = await this.avisos.cargando('Guardando el gasto...');
    try {
      const { descripcion, monto, categoria, fecha, nota, foto } = this.formulario.getRawValue();
      await this.gastoService.crear(
        {
          descripcion: descripcion.trim(),
          monto: monto as number,
          categoria: categoria as Categoria,
          fecha: fecha.substring(0, 10),
          nota: nota.trim(),
        },
        foto?.archivo ?? null,
      );
      // Al volver, la lista se recarga sola (ionViewWillEnter)
      await this.nav.navigateBack('/gastos');
      await this.avisos.exito('Gasto registrado correctamente');
    } catch (error) {
      await this.avisos.errorDePeticion(error);
    } finally {
      await carga.dismiss();
      this.guardando.set(false);
    }
  }

  private ponerFoto(foto: FotoRecibo | null): void {
    this.foto.set(foto);
    this.formulario.controls.foto.setValue(foto);
  }
}
