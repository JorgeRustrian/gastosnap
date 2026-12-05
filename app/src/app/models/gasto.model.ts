/** Categorías de un gasto: las mismas que acepta el backend. */
export const CATEGORIAS = [
  'Alimentación',
  'Transporte',
  'Servicios',
  'Entretenimiento',
  'Otros',
] as const;

export type Categoria = (typeof CATEGORIAS)[number];

/** Desde este monto la fotografía del recibo es obligatoria. */
export const MONTO_CON_FOTO = 100;

/** Un gasto tal como lo devuelve GET /gastos. */
export interface Gasto {
  id: number;
  descripcion: string;
  monto: number;
  categoria: Categoria;
  /** Fecha del gasto en formato AAAA-MM-DD. */
  fecha: string;
  nota: string | null;
  /** URL de la fotografía del recibo, o null si no tiene. */
  fotoUrl: string | null;
  fechaRegistro: string;
}

/** Datos del formulario que se envían a POST /gastos (la foto va aparte). */
export interface NuevoGasto {
  descripcion: string;
  monto: number;
  categoria: Categoria;
  fecha: string;
  nota: string;
}
