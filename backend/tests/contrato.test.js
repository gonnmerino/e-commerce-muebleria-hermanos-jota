// Category contract tests. Run with the server up:
//   npm run dev   (in one terminal)
//   npm test      (in another)
const { test } = require('node:test');
const assert = require('node:assert/strict');

const API = process.env.API_URL || 'http://localhost:3000/api';
const ID_THAT_DOES_NOT_EXIST = '6712f0a1c3e9a1b2c3d4e5f6';

async function request(method, path, body) {
  const response = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  return { status: response.status, data };
}

test('GET /categories → 200 with a list of categories', async () => {
  const { status, data } = await request('GET', '/categories');
  assert.equal(status, 200);
  assert.ok(Array.isArray(data) && data.length > 0, 'there must be categories (did you run the seed?)');
  assert.ok(data[0]._id && data[0].name, 'each category has _id and name');
});

test('POST /categories → 201; repeated → 409; no name → 400', async () => {
  const name = `Test ${Date.now()}`;
  const created = await request('POST', '/categories', { name });
  assert.equal(created.status, 201);
  assert.equal(created.data.name, name);

  const repeated = await request('POST', '/categories', { name });
  assert.equal(repeated.status, 409);
  assert.ok(repeated.data.error, 'responds { error }');

  const empty = await request('POST', '/categories', {});
  assert.equal(empty.status, 400);
  assert.ok(empty.data.error, 'responds { error }');
});

test('GET /products → each product carries its category with name (populate)', async () => {
  const { status, data } = await request('GET', '/products');
  assert.equal(status, 200);
  const withCategory = data.filter((p) => p.categoryId);
  assert.ok(withCategory.length > 0, 'at least one product has a category');
  for (const p of withCategory) {
    assert.equal(typeof p.categoryId, 'object', `the category of "${p.name}" is a raw id: missing populate`);
    assert.ok(p.categoryId.name, `the category of "${p.name}" has no name`);
  }
});

test('GET /products?categoryId=<id> → only products of that category', async () => {
  const { data: categories } = await request('GET', '/categories');
  assert.ok(Array.isArray(categories), 'GET /categories does not return a list');
  const { data: all } = await request('GET', '/products');
  const used = categories.find((c) => all.some((p) => p.categoryId?._id === c._id));
  assert.ok(used, 'there is a category with products');

  const { status, data } = await request('GET', `/products?categoryId=${used._id}`);
  assert.equal(status, 200);
  assert.ok(data.length > 0 && data.length < all.length, 'filters: returns some, not all');
  for (const p of data) assert.equal(p.categoryId._id, used._id);
});

test('GET /products/:id → the detail also carries the category with name', async () => {
  const { data: all } = await request('GET', '/products');
  const one = all.find((p) => p.categoryId);
  assert.ok(one, 'no product has a category (did you run the new seed?)');
  const { status, data } = await request('GET', `/products/${one._id}`);
  assert.equal(status, 200);
  assert.ok(data.categoryId?.name, 'missing populate in the detail');
});

test('POST /products with a category that does not exist → 400', async () => {
  const { status, data } = await request('POST', '/products', {
    name: 'Ghost table', price: 1000, categoryId: ID_THAT_DOES_NOT_EXIST,
  });
  assert.equal(status, 400);
  assert.ok(data.error, 'responds { error }');
});

test('POST /products with categoryId "abc" → 400 (not 500)', async () => {
  const { status } = await request('POST', '/products', { name: 'Weird table', price: 1000, categoryId: 'abc' });
  assert.equal(status, 400);
});

test('POST /products with a valid category → 201 and stores the reference', async () => {
  const { data: categories } = await request('GET', '/categories');
  assert.ok(Array.isArray(categories) && categories.length, 'GET /categories does not return categories');
  const { status, data } = await request('POST', '/products', {
    name: `Bench ${Date.now()}`, price: 50000, categoryId: categories[0]._id,
  });
  assert.equal(status, 201);
  assert.equal(String(data.categoryId?._id ?? data.categoryId), categories[0]._id);
  await request('DELETE', `/products/${data._id}`);
});
