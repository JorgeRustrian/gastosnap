import { Directive } from '@angular/core';
import type { AbstractControl, ValidationErrors, Validator } from '@angular/forms';
import { NG_VALIDATORS } from '@angular/forms';

/**
 * Validador para el formulario de registro (basado en plantilla): revisa que la
 * contraseña y su confirmación sean iguales. Se coloca en la etiqueta <form>,
 * así se vuelve a revisar cuando cambia cualquiera de los dos campos.
 */
@Directive({
  selector: '[appContrasenasIguales]',
  providers: [{ provide: NG_VALIDATORS, useExisting: ContrasenasIgualesDirective, multi: true }],
})
export class ContrasenasIgualesDirective implements Validator {
  validate(formulario: AbstractControl): ValidationErrors | null {
    const password = formulario.get('password')?.value as string | null;
    const confirmacion = formulario.get('confirmacion')?.value as string | null;
    // Si alguno está vacío, el error lo marca "required" en su propio campo
    if (!password || !confirmacion) {
      return null;
    }
    return password === confirmacion ? null : { contrasenasDistintas: true };
  }
}
