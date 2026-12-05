// Prueba todos los endpoints de la API de GastoSnap con el backend corriendo.
// Uso:  node pruebas/probar-api.mjs                     (usa http://localhost:8080)
//       node pruebas/probar-api.mjs http://10.0.2.2:8080
// Cada corrida crea dos usuarios nuevos, así se puede repetir las veces que sea.
import { readFile } from 'node:fs/promises';

const URL_API = process.argv[2] ?? 'http://localhost:8080';
const recibo = await readFile(new URL('./recibo-prueba.jpg', import.meta.url));

let pasaron = 0;
let fallaron = 0;

/** Hace la petición, compara el código HTTP y, si se indica, revisa el contenido. */
async function probar(titulo, esperado, peticion, revisar) {
  const respuesta = await peticion();
  const tipo = respuesta.headers.get('content-type') ?? '';
  const cuerpo = tipo.includes('json') ? await respuesta.json() : await respuesta.arrayBuffer();

  let problema = respuesta.status === esperado ? null : `se esperaba ${esperado}`;
  if (!problema && revisar) {
    problema = revisar(cuerpo, respuesta);
  }
  if (problema) fallaron++; else pasaron++;

  const mensaje = cuerpo?.message ? `  -> ${cuerpo.message}` : '';
  const detalle = problema ? `  ** ${problema}` : '';
  console.log(`${problema ? 'FALLA' : 'OK   '} ${respuesta.status}  ${titulo}${mensaje}${detalle}`);
  return cuerpo;
}

const conToken = (token) => (token ? { Authorization: `Bearer ${token}` } : {});

const enviarJson = (metodo, ruta, datos, token) =>
  fetch(URL_API + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...conToken(token) },
    body: JSON.stringify(datos),
  });

/** Envía un gasto como multipart/form-data, igual que la aplicación. */
function crearGasto(token, campos, foto) {
  const formulario = new FormData();
  for (const [campo, valor] of Object.entries(campos)) {
    formulario.append(campo, valor);
  }
  if (foto) {
    formulario.append('foto', new Blob([foto]), 'recibo.jpg');
  }
  return fetch(URL_API + '/gastos', { method: 'POST', headers: conToken(token), body: formulario });
}

const pedir = (metodo, ruta, token) =>
  fetch(ruta.startsWith('http') ? ruta : URL_API + ruta, { method: metodo, headers: conToken(token) });

/** Fecha en Guatemala con un desplazamiento en días (0 = hoy), en formato AAAA-MM-DD. */
function fecha(dias) {
  const formato = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guatemala' });
  return formato.format(new Date(Date.now() + dias * 24 * 60 * 60 * 1000));
}

/** Revisa que la respuesta 422 traiga el error de exactamente esos campos. */
const camposConError = (...esperados) => (cuerpo) => {
  const recibidos = Object.keys(cuerpo.body ?? {}).sort().join(', ');
  const buscados = [...esperados].sort().join(', ');
  return recibidos === buscados ? null : `campos con error: [${recibidos}], se esperaba [${buscados}]`;
};

const sello = Date.now().toString().slice(-6);
const usuarioA = { nombre: 'Prueba Uno', correo: `uno${sello}@correo.com`, password: 'secreta123' };
const usuarioB = { nombre: 'Prueba Dos', correo: `dos${sello}@correo.com`, password: 'secreta123' };

console.log(`Probando ${URL_API}\n\n== Registro e inicio de sesión`);

await probar('Registro del usuario A', 201, () => enviarJson('POST', '/auth/registro', usuarioA),
  (c) => ('password' in c.body ? 'la respuesta incluye la contraseña' : null));
await probar('Registro con el mismo correo', 409,
  () => enviarJson('POST', '/auth/registro', usuarioA));
await probar('Registro con datos inválidos', 422,
  () => enviarJson('POST', '/auth/registro', { nombre: '', correo: 'no-es-correo', password: '123' }),
  camposConError('nombre', 'correo', 'password'));
await probar('Login con contraseña incorrecta', 401,
  () => enviarJson('POST', '/auth/login', { correo: usuarioA.correo, password: 'otra-clave' }));
const loginA = await probar('Login del usuario A', 200,
  () => enviarJson('POST', '/auth/login', usuarioA),
  (c) => (c.body?.token && c.body.usuario?.nombre === 'Prueba Uno' ? null : 'falta el token o el nombre'));
const tokenA = loginA.body.token;
await probar('Registro del usuario B', 201, () => enviarJson('POST', '/auth/registro', usuarioB));
const tokenB = (await probar('Login del usuario B', 200, () => enviarJson('POST', '/auth/login', usuarioB)))
  .body.token;

console.log('\n== Token');
await probar('GET /gastos sin token', 401, () => pedir('GET', '/gastos'));
const [cabecera, datos, firma] = tokenA.split('.');
const mitad = Math.floor(datos.length / 2);
const datosAlterados = datos.slice(0, mitad) + (datos[mitad] === 'A' ? 'B' : 'A') + datos.slice(mitad + 1);
await probar('GET /gastos con el token alterado', 401,
  () => pedir('GET', '/gastos', `${cabecera}.${datosAlterados}.${firma}`));

console.log('\n== Crear gastos');
await probar('Gasto menor a Q100 sin foto', 201,
  () => crearGasto(tokenA, { descripcion: 'Almuerzo', monto: '45.50', categoria: 'Alimentación', fecha: fecha(0) }),
  (c) => (c.body.fotoUrl === null && c.body.categoria === 'Alimentación' ? null : 'datos distintos a los enviados'));
await probar('Gasto de Q150 sin foto', 422,
  () => crearGasto(tokenA, { descripcion: 'Internet', monto: '150', categoria: 'Servicios', fecha: fecha(-1) }),
  camposConError('foto'));
const conFoto = await probar('Gasto de Q150 con foto', 201,
  () => crearGasto(tokenA, { descripcion: 'Internet', monto: '150', categoria: 'Servicios', fecha: fecha(-1) },
    recibo),
  (c) => (c.body.fotoUrl ? null : 'no devolvió la URL de la foto'));
await probar('La foto se ve en su URL sin token', 200, () => pedir('GET', conFoto.body.fotoUrl),
  (c, r) => (r.headers.get('content-type') === 'image/jpeg' && c.byteLength === recibo.length
    ? null : 'la imagen no coincide'));
await probar('Gasto con cuatro datos inválidos', 422,
  () => crearGasto(tokenA, { descripcion: 'ab', monto: '10.555', categoria: 'Comida', fecha: fecha(1) }),
  camposConError('descripcion', 'monto', 'categoria', 'fecha'));
await probar('Gasto con monto 0', 422,
  () => crearGasto(tokenA, { descripcion: 'Nada', monto: '0', categoria: 'Otros', fecha: fecha(0), nota: 'x' }),
  camposConError('monto'));
await probar('Gasto con monto negativo', 422,
  () => crearGasto(tokenA, { descripcion: 'Nada', monto: '-5', categoria: 'Otros', fecha: fecha(0), nota: 'x' }),
  camposConError('monto'));
await probar('Gasto de categoría Otros sin nota', 422,
  () => crearGasto(tokenA, { descripcion: 'Regalo', monto: '20', categoria: 'Otros', fecha: fecha(0) }),
  camposConError('nota'));
await probar('Gasto de categoría Otros con nota', 201,
  () => crearGasto(tokenA,
    { descripcion: 'Regalo', monto: '20', categoria: 'Otros', fecha: fecha(-2), nota: 'Cumpleaños de mamá' }));
await probar('Gasto con un archivo que no es imagen', 415,
  () => crearGasto(tokenA, { descripcion: 'Bus', monto: '5', categoria: 'Transporte', fecha: fecha(0) },
    Buffer.from('esto no es una imagen')));
const grande = Buffer.alloc(6 * 1024 * 1024);
recibo.copy(grande);
await probar('Gasto con una foto de 6 MB', 413,
  () => crearGasto(tokenA, { descripcion: 'Taxi', monto: '120', categoria: 'Transporte', fecha: fecha(0) }, grande));
const paraBorrar = await probar('Gasto de Q120 con foto (para borrarlo)', 201,
  () => crearGasto(tokenA, { descripcion: 'Taxi', monto: '120', categoria: 'Transporte', fecha: fecha(-3) },
    recibo));
await probar('POST /gastos en JSON en vez de multipart', 415,
  () => enviarJson('POST', '/gastos', { descripcion: 'Taxi', monto: 10 }, tokenA));

console.log('\n== Listado, aislamiento y eliminación');
const total = (gastos) => gastos.reduce((suma, g) => suma + g.monto, 0).toFixed(2);
await probar('El usuario A ve sus 4 gastos', 200, () => pedir('GET', '/gastos', tokenA),
  (c) => (c.body.length === 4 && total(c.body) === '335.50'
    ? null : `llegaron ${c.body.length} gastos con total ${total(c.body)}`));
await probar('El usuario B no ve los gastos de A', 200, () => pedir('GET', '/gastos', tokenB),
  (c) => (c.body.length === 0 ? null : `B ve ${c.body.length} gastos`));
await probar('B intenta borrar un gasto de A', 404,
  () => pedir('DELETE', `/gastos/${paraBorrar.body.id}`, tokenB));
await probar('Borrar un gasto que no existe', 404, () => pedir('DELETE', '/gastos/999999999', tokenA));
await probar('Borrar con un id que no es número', 400, () => pedir('DELETE', '/gastos/abc', tokenA));
await probar('A borra su gasto de Q120', 200,
  () => pedir('DELETE', `/gastos/${paraBorrar.body.id}`, tokenA));
await probar('La foto del gasto borrado ya no existe', 404, () => pedir('GET', paraBorrar.body.fotoUrl));
await probar('El usuario A ahora ve 3 gastos', 200, () => pedir('GET', '/gastos', tokenA),
  (c) => (c.body.length === 3 && total(c.body) === '215.50'
    ? null : `llegaron ${c.body.length} gastos con total ${total(c.body)}`));

console.log(`\n${pasaron} de ${pasaron + fallaron} pruebas pasaron`);
console.log(`Foto que queda guardada: ${conFoto.body.fotoUrl}`);
process.exitCode = fallaron === 0 ? 0 : 1;
