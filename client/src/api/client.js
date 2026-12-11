const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const authToken = token || localStorage.getItem('agroconnect_token');
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  getProfile: () => request('/auth/me'),

  // Produce
  listProduce: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== '' && v !== undefined && v !== null && v !== false) {
        query.set(k, String(v));
      }
    });
    const qs = query.toString();
    return request(`/produce${qs ? `?${qs}` : ''}`);
  },
  getFarmerSummary: () => request('/produce/farmer/summary'),
  createProduce: (payload) => request('/produce', { method: 'POST', body: payload }),
  updateProduce: (id, payload) => request(`/produce/${id}`, { method: 'PUT', body: payload }),
  deleteProduce: (id) => request(`/produce/${id}`, { method: 'DELETE' }),

  // Orders
  listOrders: () => request('/orders'),
  createOrder: (payload) => request('/orders', { method: 'POST', body: payload }),
  updateOrderStatus: (id, status) =>
    request(`/orders/${id}/status`, { method: 'PATCH', body: { status } }),
};
