const API_URL = import.meta.env.VITE_API_URL;

export const TOKEN_KEY = 'token';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = token
    ? { ...options.headers, Authorization: `Bearer ${token}` }
    : options.headers;

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error || `Error ${res.status}`);
  }
  return res.json();
}

function sendJson(endpoint, method, data) {
  return request(endpoint, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

export function fetchProducts() {
  return request('/productos');
}

export function fetchProductById(id) {
  return request(`/productos/${id}`);
}

export function createProduct(data) {
  return sendJson('/productos', 'POST', data);
}

export function updateProduct(id, data) {
  return sendJson(`/productos/${id}`, 'PUT', data);
}

export function deleteProduct(id) {
  return request(`/productos/${id}`, { method: 'DELETE' });
}

export function registerUser(data) {
  return sendJson('/usuarios/registro', 'POST', data);
}

export function loginUser(credentials) {
  return sendJson('/usuarios/login', 'POST', credentials);
}

export function fetchProfile() {
  return request('/usuarios/perfil');
}
