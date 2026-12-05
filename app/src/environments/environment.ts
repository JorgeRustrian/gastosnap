// Configuración de desarrollo (ionic serve / ng serve en el navegador de la computadora).
// En el build de producción, que es el que se instala en Android, este archivo se
// reemplaza por environment.prod.ts (ver fileReplacements en angular.json).

export const environment = {
  production: false,
  /** Dirección del backend de GastoSnap. */
  apiUrl: 'http://localhost:8080',
  /** Carné del estudiante; la barra superior muestra sus últimos cuatro dígitos. */
  carne: '202404318',
};
