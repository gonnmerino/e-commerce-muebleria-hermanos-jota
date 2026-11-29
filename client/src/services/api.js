const API_URL = import.meta.env.VITE_API_URL;

export const TOKEN_KEY = 'token';
export const AUTH_EXPIRED_EVENT = 'auth:expired';

async function request(endpoint, options = {}) {
  const { public: isPublic = false, ...fetchOptions } = options;
  const token = isPublic ? null : localStorage.getItem(TOKEN_KEY);
  const headers = token
    ? { ...fetchOptions.headers, Authorization: `Bearer ${token}` }
    : fetchOptions.headers;

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    const body = await res.json().catch(() => null);
    throw new Error(body?.error || `Error ${res.status}`);
  }
  return res.json();
}

function sendJson(endpoint, method, data, options = {}) {
  return request(endpoint, {
    ...options,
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

export function fetchCategories() {
  return request('/categorias');
}

export function createCategory(data) {
  return sendJson('/categorias', 'POST', data);
}

export function updateCategory(id, data) {
  return sendJson(`/categorias/${id}`, 'PUT', data);
}

export function deleteCategory(id) {
  return request(`/categorias/${id}`, { method: 'DELETE' });
}

export function registerUser(data) {
  return sendJson('/usuarios/registro', 'POST', data, { public: true });
}

export function loginUser(credentials) {
  return sendJson('/usuarios/login', 'POST', credentials, { public: true });
}

export function fetchProfile() {
  return request('/usuarios/perfil');
}

export function createOrder(items) {
  return sendJson('/pedidos', 'POST', { items });
}

export function fetchMyOrders() {
  return request('/pedidos');
}

export function fetchAllOrders() {
  return request('/pedidos/todos');
}

export function updateOrderStatus(id, estado) {
  return sendJson(`/pedidos/${id}/estado`, 'PUT', { estado });
}
