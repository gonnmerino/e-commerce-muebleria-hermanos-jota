const { test } = require('node:test');
const assert = require('node:assert/strict');
const { request, createUser } = require('./helpers');

const suffix = Date.now();
const user = { nombre: 'Cliente Test', email: `cliente${suffix}@test.com`, contrasena: 'secreto123' };
let token;
let product;
let admin;

test('POST /usuarios/registro → 201 sin exponer la contraseña', async () => {
  const { status, data } = await request('POST', '/usuarios/registro', user);
  assert.equal(status, 201);
  assert.equal(data.email, user.email);
  assert.equal(data.contrasena, undefined);
  assert.equal(data.rol, 'cliente');
  assert.ok(data.creadoEn, 'tiene creadoEn');
});

test('POST /usuarios/registro ignora un rol enviado por el cliente', async () => {
  const { status, data } = await request('POST', '/usuarios/registro', {
    nombre: 'Intruso', email: `intruso${suffix}@test.com`, contrasena: 'secreto123', rol: 'admin',
  });
  assert.equal(status, 201);
  assert.equal(data.rol, 'cliente');
});

test('POST /usuarios/registro con email repetido → 409', async () => {
  const { status, data } = await request('POST', '/usuarios/registro', user);
  assert.equal(status, 409);
  assert.ok(data.error);
});

test('POST /usuarios/registro con datos inválidos → 400', async () => {
  const short = await request('POST', '/usuarios/registro', { ...user, email: `otro${suffix}@test.com`, contrasena: '123' });
  assert.equal(short.status, 400);
  const noEmail = await request('POST', '/usuarios/registro', { nombre: 'Sin email', contrasena: 'secreto123' });
  assert.equal(noEmail.status, 400);
  const badEmail = await request('POST', '/usuarios/registro', { ...user, email: 'no-es-un-email' });
  assert.equal(badEmail.status, 400);
});

test('POST /usuarios/login con credenciales incorrectas → 401', async () => {
  const wrongPassword = await request('POST', '/usuarios/login', { email: user.email, contrasena: 'incorrecta' });
  assert.equal(wrongPassword.status, 401);
  const unknown = await request('POST', '/usuarios/login', { email: `nadie${suffix}@test.com`, contrasena: 'secreto123' });
  assert.equal(unknown.status, 401);
  assert.ok(unknown.data.error);
});

test('POST /usuarios/login → 200 con un JWT', async () => {
  const { status, data } = await request('POST', '/usuarios/login', user);
  assert.equal(status, 200);
  assert.equal(typeof data.token, 'string');
  assert.equal(data.usuario.email, user.email);
  assert.equal(data.usuario.contrasena, undefined);
  token = data.token;
});

test('GET /usuarios/perfil sin token o con token inválido → 401; con token → 200', async () => {
  assert.equal((await request('GET', '/usuarios/perfil')).status, 401);
  assert.equal((await request('GET', '/usuarios/perfil', undefined, 'token.falso.abc')).status, 401);
  const { status, data } = await request('GET', '/usuarios/perfil', undefined, token);
  assert.equal(status, 200);
  assert.equal(data.email, user.email);
});

test('rutas de pedidos sin token → 401', async () => {
  assert.equal((await request('GET', '/pedidos')).status, 401);
  assert.equal((await request('POST', '/pedidos', { items: [] })).status, 401);
});

test('POST /pedidos con datos inválidos → 400', async () => {
  assert.equal((await request('POST', '/pedidos', {}, token)).status, 400);
  assert.equal((await request('POST', '/pedidos', { items: [] }, token)).status, 400);
  assert.equal((await request('POST', '/pedidos', { items: [{ productoId: 'abc', cantidad: 1 }] }, token)).status, 400);
  assert.equal((await request('POST', '/pedidos', { items: [{ productoId: '6712f0a1c3e9a1b2c3d4e5f6', cantidad: 1 }] }, token)).status, 400);
});

test('POST /pedidos → 201, asociado al usuario, con total calculado y stock descontado', async () => {
  admin = await createUser('admin');
  const created = await request('POST', '/productos', { nombre: `Pedido ${suffix}`, precio: 2500, stock: 5 }, admin.token);
  assert.equal(created.status, 201);
  product = created.data;

  const { status, data } = await request('POST', '/pedidos', {
    items: [{ productoId: product._id, cantidad: 2 }],
  }, token);
  assert.equal(status, 201);
  assert.equal(data.total, 5000);
  assert.equal(data.items[0].nombre, product.nombre);
  assert.equal(data.items[0].cantidad, 2);
  assert.equal(data.estado, 'pendiente');
  assert.ok(data.usuarioId);
  assert.ok(data.creadoEn);

  const { data: updated } = await request('GET', `/productos/${product._id}`);
  assert.equal(updated.stock, 3);
});

test('POST /pedidos con más cantidad que el stock → 400 y no descuenta nada', async () => {
  const { status, data } = await request('POST', '/pedidos', {
    items: [{ productoId: product._id, cantidad: 4 }],
  }, token);
  assert.equal(status, 400);
  assert.ok(data.error.includes('Stock insuficiente'));
  const { data: updated } = await request('GET', `/productos/${product._id}`);
  assert.equal(updated.stock, 3);
});

test('POST /pedidos con varios productos donde uno falla → revierte el stock de todos (transacción)', async () => {
  const other = await request('POST', '/productos', { nombre: `Otro ${suffix}`, precio: 100, stock: 1 }, admin.token);
  const { status } = await request('POST', '/pedidos', {
    items: [
      { productoId: product._id, cantidad: 1 },
      { productoId: other.data._id, cantidad: 5 },
    ],
  }, token);
  assert.equal(status, 400);

  const first = await request('GET', `/productos/${product._id}`);
  const second = await request('GET', `/productos/${other.data._id}`);
  assert.equal(first.data.stock, 3, 'el stock del primer producto debe seguir igual');
  assert.equal(second.data.stock, 1);

  const { data: orders } = await request('GET', '/pedidos', undefined, token);
  assert.equal(orders.length, 1, 'no debe haberse creado ningún pedido nuevo');
  await request('DELETE', `/productos/${other.data._id}`, undefined, admin.token);
});

test('POST /pedidos calcula el total sin errores de punto flotante', async () => {
  const cheap = await request('POST', '/productos', { nombre: `Decimal ${suffix}`, precio: 0.1, stock: 10 }, admin.token);
  const { status, data } = await request('POST', '/pedidos', {
    items: [{ productoId: cheap.data._id, cantidad: 3 }],
  }, token);
  assert.equal(status, 201);
  assert.equal(data.total, 0.3);
  await request('DELETE', `/productos/${cheap.data._id}`, undefined, admin.token);
});

test('GET /pedidos y /pedidos/:id devuelven solo los pedidos del usuario autenticado', async () => {
  const { status, data } = await request('GET', '/pedidos', undefined, token);
  assert.equal(status, 200);
  assert.equal(data.length, 2);

  const detail = await request('GET', `/pedidos/${data[0]._id}`, undefined, token);
  assert.equal(detail.status, 200);

  const other = await createUser('cliente');
  const foreign = await request('GET', `/pedidos/${data[0]._id}`, undefined, other.token);
  assert.equal(foreign.status, 404);
  const foreignList = await request('GET', '/pedidos', undefined, other.token);
  assert.equal(foreignList.data.length, 0);
});

test('GET /pedidos/todos → 401 sin token y 403 a un cliente', async () => {
  assert.equal((await request('GET', '/pedidos/todos')).status, 401);
  assert.equal((await request('GET', '/pedidos/todos', undefined, token)).status, 403);
});

test('GET /pedidos/todos → el admin ve los pedidos de todos con nombre y email del cliente', async () => {
  const { status, data } = await request('GET', '/pedidos/todos', undefined, admin.token);
  assert.equal(status, 200);

  const mine = data.filter((order) => order.usuarioId?.email === user.email);
  assert.equal(mine.length, 2);
  assert.equal(mine[0].usuarioId.nombre, user.nombre);
  assert.equal(mine[0].usuarioId.contrasena, undefined);
  assert.ok(mine[0].items.length > 0 && typeof mine[0].total === 'number');

  const pending = await request('GET', '/pedidos/todos?estado=pendiente', undefined, admin.token);
  assert.equal(pending.status, 200);
  assert.ok(pending.data.every((order) => order.estado === 'pendiente'));

  assert.equal((await request('GET', '/pedidos/todos?estado=inventado', undefined, admin.token)).status, 400);
});

test('PUT /pedidos/:id/estado → solo el admin; estado inválido → 400; inexistente → 404', async () => {
  const { data } = await request('GET', '/pedidos', undefined, token);
  const id = data[0]._id;

  assert.equal((await request('PUT', `/pedidos/${id}/estado`, { estado: 'pagado' })).status, 401);
  assert.equal((await request('PUT', `/pedidos/${id}/estado`, { estado: 'pagado' }, token)).status, 403);

  const updated = await request('PUT', `/pedidos/${id}/estado`, { estado: 'enviado' }, admin.token);
  assert.equal(updated.status, 200);
  assert.equal(updated.data.estado, 'enviado');
  assert.equal(updated.data.usuarioId.email, user.email);

  const mine = await request('GET', `/pedidos/${id}`, undefined, token);
  assert.equal(mine.data.estado, 'enviado');

  assert.equal((await request('PUT', `/pedidos/${id}/estado`, { estado: 'inventado' }, admin.token)).status, 400);
  assert.equal((await request('PUT', `/pedidos/${id}/estado`, {}, admin.token)).status, 400);
  assert.equal((await request('PUT', '/pedidos/6712f0a1c3e9a1b2c3d4e5f6/estado', { estado: 'pagado' }, admin.token)).status, 404);
});

test('limpieza del producto de prueba', async () => {
  const { status } = await request('DELETE', `/productos/${product._id}`, undefined, admin.token);
  assert.equal(status, 200);
});
