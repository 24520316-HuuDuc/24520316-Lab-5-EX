import { getIdToken } from '../lib/firebase.js';

const BASE = import.meta.env.VITE_API_BASE ?? '';

async function apiFetch(path, { method = 'GET', body, auth = true, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) headers.Authorization = `Bearer ${await getIdToken()}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const getMessages = (roomId, signal) =>
  apiFetch(`/api/v2/rooms/${encodeURIComponent(roomId)}/messages`, { signal });

/** Ghi tin nhắn. UI KHÔNG tự append – chờ sự kiện realtime từ Change Stream. */
export const postMessageToApi = (roomId, text, role = 'user') =>
  apiFetch(`/api/v2/rooms/${encodeURIComponent(roomId)}/messages`, {
    method: 'POST',
    body: { text, role },
  });

export const queryClips = (player) =>
  apiFetch(`/api/v2/clips?player=${encodeURIComponent(player ?? '')}`, { auth: false });
