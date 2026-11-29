const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const { request: sendRequest, requestRaw, createUser } = require('./helpers');

const NONEXISTENT_ID = '6712f0a1c3e9a1b2c3d4e5f6';

let adminToken;

before(async () => {
  adminToken = (await createUser('admin')).token;
});

const request = (method, path, body) => sendRequest(method, path, body, adminToken);

test('crear, editar o borrar sin token → 401; con un cliente → 403', async () => {
  const customer = await createUser('cliente');
  const product = { nombre: 'Sin permiso', precio: 1 };

  assert.equal((await sendRequest('POST', '/productos', product)).status, 401);
  assert.equal((await sendRequest('PUT', `/productos/${NONEXISTENT_ID}`, product)).status, 401);
  assert.equal((await sendRequest('DELETE', `/productos/${NONEXISTENT_ID}`)).status, 401);
  assert.equal((await sendRequest('POST', '/categorias', { nombre: 'Sin permiso' })).status, 401);
  assert.equal((await sendRequest('PUT', `/categorias/${NONEXISTENT_ID}`, { nombre: 'X' })).status, 401);
  assert.equal((await sendRequest('DELETE', `/categorias/${NONEXISTENT_ID}`)).status, 401);

  assert.equal((await sendRequest('POST', '/productos', product, customer.token)).status, 403);
  assert.equal((await sendRequest('PUT', `/productos/${NONEXISTENT_ID}`, product, customer.token)).status, 403);
  assert.equal((await sendRequest('DELETE', `/productos/${NONEXISTENT_ID}`, undefined, customer.token)).status, 403);
  assert.equal((await sendRequest('POST', '/categorias', { nombre: 'Sin permiso' }, customer.token)).status, 403);
  assert.equal((await sendRequest('PUT', `/categorias/${NONEXISTENT_ID}`, { nombre: 'X' }, customer.token)).status, 403);
  assert.equal((await sendRequest('DELETE', `/categorias/${NONEXISTENT_ID}`, undefined, customer.token)).status, 403);
});

test('GET /productos y /categorias son públicos', async () => {
  assert.equal((await sendRequest('GET', '/productos')).status, 200);
  assert.equal((await sendRequest('GET', '/categorias')).status, 200);
});

test('GET /categorias → 200 con una lista de categorías', async () => {
  const { status, data } = await request('GET', '/categorias');
  assert.equal(status, 200);
  assert.ok(Array.isArray(data) && data.length > 0, 'tiene que haber categorías (¿corriste el seed?)');
  assert.ok(data[0]._id && data[0].nombre, 'cada categoría tiene _id y nombre');
});

test('POST /categorias → 201; repetida → 409; sin nombre → 400', async () => {
  const nombre = `Test ${Date.now()}`;
  const created = await request('POST', '/categorias', { nombre });
  assert.equal(created.status, 201);
  assert.equal(created.data.nombre, nombre);

  const repeated = await request('POST', '/categorias', { nombre });
  assert.equal(repeated.status, 409);
  assert.ok(repeated.data.error, 'responde { error }');

  const empty = await request('POST', '/categorias', {});
  assert.equal(empty.status, 400);
  assert.ok(empty.data.error, 'responde { error }');
});

test('PUT /categorias/:id → renombra; repetida → 409; vacía → 400; inexistente → 404', async () => {
  const nombre = `Test ${Date.now()}`;
  const other = await request('POST', '/categorias', { nombre: `${nombre} otra` });
  const created = await request('POST', '/categorias', { nombre });

  const renamed = await request('PUT', `/categorias/${created.data._id}`, { nombre: `${nombre} editada` });
  assert.equal(renamed.status, 200);
  assert.equal(renamed.data.nombre, `${nombre} editada`);

  const repeated = await request('PUT', `/categorias/${created.data._id}`, { nombre: other.data.nombre });
  assert.equal(repeated.status, 409);
  assert.ok(repeated.data.error, 'responde { error }');

  const empty = await request('PUT', `/categorias/${created.data._id}`, { nombre: '   ' });
  assert.equal(empty.status, 400);

  assert.equal((await request('PUT', `/categorias/${NONEXISTENT_ID}`, { nombre: 'Nueva' })).status, 404);
  assert.equal((await request('PUT', '/categorias/no-es-un-id', { nombre: 'Nueva' })).status, 400);

  await request('DELETE', `/categorias/${created.data._id}`);
  await request('DELETE', `/categorias/${other.data._id}`);
});

test('DELETE /categorias/:id → 200 si está vacía; 409 si tiene productos; 404 si no existe', async () => {
  const empty = await request('POST', '/categorias', { nombre: `Test ${Date.now()} vacía` });
  const deleted = await request('DELETE', `/categorias/${empty.data._id}`);
  assert.equal(deleted.status, 200);
  assert.ok(deleted.data.mensaje, 'responde { mensaje }');
  assert.equal((await request('DELETE', `/categorias/${empty.data._id}`)).status, 404);

  const used = await request('POST', '/categorias', { nombre: `Test ${Date.now()} con productos` });
  const product = await request('POST', '/productos', { nombre: 'En categoría', precio: 1, categoriaId: used.data._id });
  const blocked = await request('DELETE', `/categorias/${used.data._id}`);
  assert.equal(blocked.status, 409);
  assert.ok(blocked.data.error, 'responde { error }');

  await request('DELETE', `/productos/${product.data._id}`);
  assert.equal((await request('DELETE', `/categorias/${used.data._id}`)).status, 200);
  assert.equal((await request('DELETE', '/categorias/no-es-un-id')).status, 400);
});

test('GET /productos → cada producto trae su categoría con nombre (populate)', async () => {
  const { status, data } = await request('GET', '/productos');
  assert.equal(status, 200);
  const withCategory = data.filter((p) => p.categoriaId);
  assert.ok(withCategory.length > 0, 'al menos un producto tiene categoría');
  for (const p of withCategory) {
    assert.equal(typeof p.categoriaId, 'object', `la categoría de "${p.nombre}" es un id crudo: falta populate`);
    assert.ok(p.categoriaId.nombre, `la categoría de "${p.nombre}" no tiene nombre`);
  }
});

test('GET /productos devuelve todos los campos en español', async () => {
  const { data } = await request('GET', '/productos');
  assert.ok(data.length > 0, 'tiene que haber productos (¿corriste el seed?)');
  const english = ['name', 'price', 'image', 'description', 'featured', 'specs', 'categoryId', 'createdAt', 'updatedAt'];
  for (const p of data) {
    assert.ok(p.nombre, 'tiene nombre');
    assert.equal(typeof p.precio, 'number', 'tiene precio');
    assert.equal(typeof p.stock, 'number', 'tiene stock');
    assert.equal(typeof p.destacado, 'boolean', 'tiene destacado');
    assert.ok(p.creadoEn && p.actualizadoEn, 'tiene creadoEn y actualizadoEn');
    for (const key of english) assert.equal(p[key], undefined, `no debe existir el campo ${key}`);
  }
});

test('GET /productos?categoriaId=<id> → solo los productos de esa categoría', async () => {
  const { data: categories } = await request('GET', '/categorias');
  assert.ok(Array.isArray(categories), 'GET /categorias no devuelve una lista');
  const { data: all } = await request('GET', '/productos');
  const used = categories.find((c) => all.some((p) => p.categoriaId?._id === c._id));
  assert.ok(used, 'hay una categoría con productos');

  const { status, data } = await request('GET', `/productos?categoriaId=${used._id}`);
  assert.equal(status, 200);
  assert.ok(data.length > 0 && data.length < all.length, 'filtra: devuelve algunos, no todos');
  for (const p of data) assert.equal(p.categoriaId._id, used._id);

  assert.equal((await request('GET', '/productos?categoriaId=abc')).status, 400);
});

test('GET /productos/:id → el detalle también trae la categoría con nombre', async () => {
  const { data: all } = await request('GET', '/productos');
  const one = all.find((p) => p.categoriaId);
  assert.ok(one, 'ningún producto tiene categoría (¿corriste el seed nuevo?)');
  const { status, data } = await request('GET', `/productos/${one._id}`);
  assert.equal(status, 200);
  assert.ok(data.categoriaId?.nombre, 'falta populate en el detalle');
});

test('GET /productos/:id con id mal formado → 400; inexistente → 404', async () => {
  const malformed = await request('GET', '/productos/abc');
  assert.equal(malformed.status, 400);
  assert.equal(malformed.data.error, 'El id no tiene un formato válido');
  assert.equal((await request('GET', `/productos/${NONEXISTENT_ID}`)).status, 404);
});

test('POST /productos con los campos de la consigna → 201', async () => {
  const { status, data } = await request('POST', '/productos', {
    nombre: `Mesa ${Date.now()}`,
    precio: 45000,
    imagenUrl: 'https://ejemplo.com/mesa.png',
    descripcion: 'Mesa de roble',
    stock: 3,
    destacado: true,
    especificaciones: { material: 'Roble', dimensiones: '120x80', acabado: 'Natural', peso: '20kg' },
  });
  assert.equal(status, 201);
  assert.equal(data.imagenUrl, 'https://ejemplo.com/mesa.png');
  assert.equal(data.descripcion, 'Mesa de roble');
  assert.equal(data.especificaciones.dimensiones, '120x80');
  assert.equal(data.destacado, true);
  await request('DELETE', `/productos/${data._id}`);
});

test('POST /productos solo con nombre y precio → 201 (categoría e imagen son opcionales)', async () => {
  const { status, data } = await request('POST', '/productos', {
    nombre: `Banco ${Date.now()}`, precio: 1000,
  });
  assert.equal(status, 201);
  assert.equal(data.stock, 0);
  await request('DELETE', `/productos/${data._id}`);
});

test('POST /productos sin nombre o con los campos en inglés → 400', async () => {
  const { status, data } = await request('POST', '/productos', { name: 'Mesa fantasma', price: 1000 });
  assert.equal(status, 400);
  assert.ok(data.error, 'responde { error }');
});

test('POST /productos con una categoría que no existe → 400', async () => {
  const { status, data } = await request('POST', '/productos', {
    nombre: 'Mesa fantasma', precio: 1000, categoriaId: NONEXISTENT_ID,
  });
  assert.equal(status, 400);
  assert.ok(data.error, 'responde { error }');
});

test('POST /productos con categoriaId "abc" → 400 (no 500)', async () => {
  const { status } = await request('POST', '/productos', { nombre: 'Mesa rara', precio: 1000, categoriaId: 'abc' });
  assert.equal(status, 400);
});

test('POST /productos con una categoría válida → 201 y guarda la referencia', async () => {
  const { data: categories } = await request('GET', '/categorias');
  assert.ok(Array.isArray(categories) && categories.length, 'GET /categorias no devuelve categorías');
  const { status, data } = await request('POST', '/productos', {
    nombre: `Banco ${Date.now()}`, precio: 50000, categoriaId: categories[0]._id,
  });
  assert.equal(status, 201);
  assert.equal(String(data.categoriaId?._id ?? data.categoriaId), categories[0]._id);
  await request('DELETE', `/productos/${data._id}`);
});

test('PUT /productos/:id con un tipo inválido → 400 con el campo en el mensaje', async () => {
  const created = await request('POST', '/productos', { nombre: `Tipo ${Date.now()}`, precio: 10 });
  const { status, data } = await request('PUT', `/productos/${created.data._id}`, { precio: 'abc' });
  assert.equal(status, 400);
  assert.ok(data.error.includes('precio'), `el mensaje debe nombrar el campo: ${data.error}`);
  assert.equal(data.error, 'El valor del campo precio no es válido');
  await request('DELETE', `/productos/${created.data._id}`);
});

test('un body que no es JSON → 400 y no 500', async () => {
  const form = await requestRaw('POST', '/usuarios/login', 'email=a@a.com&contrasena=123456', {
    'Content-Type': 'application/x-www-form-urlencoded',
  });
  assert.equal(form.status, 400);

  const empty = await requestRaw('POST', '/usuarios/registro');
  assert.equal(empty.status, 400);

  const broken = await requestRaw('POST', '/usuarios/login', '{roto', { 'Content-Type': 'application/json' });
  assert.equal(broken.status, 400);
  assert.equal(broken.data.error, 'El cuerpo de la solicitud no es un JSON válido');
});

test('los errores también llevan los headers de CORS', async () => {
  const response = await requestRaw('POST', '/usuarios/login', '{roto', {
    'Content-Type': 'application/json',
    Origin: 'https://ejemplo.com',
  });
  assert.equal(response.status, 400);
  assert.ok(response.headers.get('access-control-allow-origin'), 'falta access-control-allow-origin');
});
