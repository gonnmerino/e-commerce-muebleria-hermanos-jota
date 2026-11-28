const API_URL = import.meta.env.VITE_API_URL;

async function request(endpoint, options) {
  const res = await fetch(`${API_URL}${endpoint}`, options);
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message || `Error ${res.status}`);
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
