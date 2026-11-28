const mongoose = require('mongoose');

const API = process.env.API_URL || 'http://localhost:3000/api';

async function request(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  return { status: response.status, data };
}

async function requestRaw(method, path, body, headers = {}) {
  const response = await fetch(API + path, { method, headers, body });
  const data = await response.json();
  return { status: response.status, data, headers: response.headers };
}

async function createUser(rol = 'cliente') {
  const credentials = {
    nombre: `Test ${rol}`,
    email: `${rol}${Date.now()}${Math.floor(Math.random() * 1000)}@test.com`,
    contrasena: 'secreto123',
  };
  await request('POST', '/usuarios/registro', credentials);

  if (rol === 'admin') {
    await mongoose.connect(process.env.MONGO_URI);
    await mongoose.connection.db
      .collection('usuarios')
      .updateOne({ email: credentials.email }, { $set: { rol: 'admin' } });
    await mongoose.disconnect();
  }

  const { data } = await request('POST', '/usuarios/login', credentials);
  return { ...credentials, token: data.token };
}

module.exports = { API, request, requestRaw, createUser };
