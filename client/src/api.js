/**
 * API base:
 * - Dev: leave VITE_API_URL empty → same-origin + Vite proxy to port 5000
 * - Production static host: set VITE_API_URL=https://your-api-host (no trailing slash)
 */
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function getToken() {
  return localStorage.getItem('token');
}

export function setToken(t) {
  if (t) localStorage.setItem('token', t);
  else localStorage.removeItem('token');
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers });
  } catch (err) {
    const hint =
      import.meta.env.DEV && !BASE
        ? ' Is the API running? (cd server && npm run dev on port 5000)'
        : BASE
          ? ` (${BASE})`
          : ' Set VITE_API_URL if the API is on another host.';
    throw new Error(`Cannot reach server.${hint} — ${err.message || 'network error'}`);
  }

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text || 'Invalid JSON' };
  }

  if (!res.ok) {
    let msg = data?.message || res.statusText || 'Request failed';
    if (Array.isArray(data?.details) && data.details.length) {
      msg = `${msg}: ${data.details.join('; ')}`;
    }
    const err = new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  health: () => request('/api/health'),
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/api/auth/me'),
  listings: (q = '') => request(`/api/listings${q}`),
  listing: (id) => request(`/api/listings/${id}`),
  createListing: (body) => request('/api/listings', { method: 'POST', body: JSON.stringify(body) }),
  updateListing: (id, body) =>
    request(`/api/listings/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteListing: (id) => request(`/api/listings/${id}`, { method: 'DELETE' }),
  predict: (body) => request('/api/predict', { method: 'POST', body: JSON.stringify(body) }),
  recommend: (params) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/recommendations?${qs}`);
  },
  dashboard: () => request('/api/dashboard'),
  heatmap: () => request('/api/map/heatmap'),
  adminUsers: () => request('/api/admin/users'),
  adminAnalytics: () => request('/api/admin/analytics'),
  adminListings: () => request('/api/admin/listings'),
  adminSetRole: (id, role) =>
    request(`/api/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  adminDeleteUser: (id) => request(`/api/admin/users/${id}`, { method: 'DELETE' }),
  adminDeleteListing: (id) => request(`/api/admin/listings/${id}`, { method: 'DELETE' }),
  
  // New Location APIs
  cities: () => request('/api/predict/cities'),
  suggestLocality: (body) => request('/api/predict/suggest', { method: 'POST', body: JSON.stringify(body) }),
  
  // Reviews
  reviews: (listingId) => request(`/api/reviews/${listingId}`),
  createReview: (body) => request('/api/reviews', { method: 'POST', body: JSON.stringify(body) }),
  deleteReview: (id) => request(`/api/reviews/${id}`, { method: 'DELETE' }),

  // Bookings
  myBookings: () => request('/api/bookings/my-bookings'),
  createBooking: (body) => request('/api/bookings', { method: 'POST', body: JSON.stringify(body) }),
  updateBookingStatus: (id, status) =>
    request(`/api/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Payments
  createPaymentOrder: (body) => request('/api/payments/order', { method: 'POST', body: JSON.stringify(body) }),
  verifyPayment: (body) => request('/api/payments/verify', { method: 'POST', body: JSON.stringify(body) })
};
