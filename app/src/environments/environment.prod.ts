// Configuración de la app instalada en Android. 10.0.2.2 es la computadora vista desde
// el emulador; en un teléfono físico se cambia por la IP de la computadora en la red.

export const environment = {
  production: true,
  /** Dirección del backend de GastoSnap. */
  apiUrl: 'http://10.0.2.2:8080',
  /** Carné del estudiante; la barra superior muestra sus últimos cuatro dígitos. */
  carne: '202404318',
};
