const BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || res.statusText);
  return data;
}

export const api = {
  getIntersections: () => request('/api/intersections'),
  getIntersection: (id) => request(`/api/intersections/${id}`),
  createIntersection: (body) => request('/api/intersections', { method: 'POST', body: JSON.stringify(body) }),
  updateIntersection: (id, body) => request(`/api/intersections/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteIntersection: (id) => request(`/api/intersections/${id}`, { method: 'DELETE' }),
  updateDensity: (id, laneUpdates) =>
    request(`/api/intersections/${id}/density`, { method: 'PATCH', body: JSON.stringify({ laneUpdates }) }),
  setSignal: (id, activeSignal, signalState) =>
    request(`/api/intersections/${id}/signal`, {
      method: 'PATCH',
      body: JSON.stringify({ activeSignal, signalState }),
    }),
  getLogs: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/intersections/logs${q ? `?${q}` : ''}`);
  },
  getStats: () => request('/api/intersections/stats'),
  simulateTraffic: (id) => request(`/api/intersections/${id}/simulate`, { method: 'POST' }),
  forceNextSignal: (id) => request(`/api/intersections/${id}/force-next`, { method: 'POST' }),
};
