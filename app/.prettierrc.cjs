// Configuración de Prettier de Ionic con líneas de 100 caracteres como máximo.
// Las plantillas .html se formatean con el parser de Angular para respetar @if y @for.
const ionic = require('@ionic/prettier-config');

module.exports = {
  ...ionic,
  printWidth: 100,
  overrides: [...ionic.overrides, { files: '*.html', options: { parser: 'angular' } }],
};
