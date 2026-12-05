// Muestra la respuesta del backend cuando un gasto trae datos inválidos (código 422).
// Uso:  node pruebas/ejemplo-422.mjs        (con el backend corriendo en http://localhost:8080)
// Crea un usuario de prueba, inicia sesión y envía un gasto con cuatro datos inválidos.
const URL_API = process.argv[2] ?? 'http://localhost:8080';

const usuario = {
  nombre: 'Usuario de ejemplo',
  correo: `ejemplo${Date.now().toString().slice(-6)}@correo.com`,
  password: 'secreta123',
};
const json = { 'Content-Type': 'application/json' };
await fetch(`${URL_API}/auth/registro`, { method: 'POST', headers: json, body: JSON.stringify(usuario) });
const login = await (
  await fetch(`${URL_API}/auth/login`, { method: 'POST', headers: json, body: JSON.stringify(usuario) })
).json();

const gasto = new FormData();
gasto.append('descripcion', 'ab'); // menos de 3 caracteres
gasto.append('monto', '10.555'); // más de 2 decimales
gasto.append('categoria', 'Comida'); // no es una de las categorías
gasto.append('fecha', '2099-12-25'); // fecha futura

const respuesta = await fetch(`${URL_API}/gastos`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${login.body.token}` },
  body: gasto,
});
console.log(`POST /gastos -> HTTP ${respuesta.status}`);
console.log(JSON.stringify(await respuesta.json(), null, 2));
