import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Fecha de hoy según el teléfono, en formato AAAA-MM-DD. */
export function fechaDeHoy(): string {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

/**
 * Validador personalizado: la fecha del gasto no puede ser futura.
 * ion-datetime entrega la fecha como texto ISO (2026-12-02 o 2026-12-02T10:30:00),
 * así que basta comparar los primeros 10 caracteres con la fecha de hoy.
 */
export const fechaNoFutura: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valor = control.value as string | null;
  if (!valor) {
    return null; // del campo vacío se encarga Validators.required
  }
  return valor.substring(0, 10) > fechaDeHoy() ? { fechaFutura: true } : null;
};

/** El monto tiene que ser mayor que 0. */
export const mayorQueCero: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const valor = control.value as number | null;
  if (valor === null || valor === undefined) {
    return null;
  }
  return valor > 0 ? null : { mayorQueCero: true };
};

/** El monto puede tener como máximo 2 decimales (por ejemplo 125.50). */
export const maximoDosDecimales: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const valor = control.value as number | null;
  if (valor === null || valor === undefined) {
    return null;
  }
  return /^-?\d+(\.\d{1,2})?$/.test(String(valor)) ? null : { decimales: true };
};
