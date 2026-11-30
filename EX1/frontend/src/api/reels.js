// Để trống -> dùng proxy của Vite (/api -> http://localhost:5000)
const BASE = import.meta.env.VITE_API_BASE ?? '';

async function request(path, init) {
  const res = await fetch(`${BASE}${path}`, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export function fetchReels(signal) {
  return request('/api/v2/reels', { signal });
}

export function endorseReel(id) {
  return request(`/api/v2/reels/${id}/endorse`, { method: 'PATCH' });
}
