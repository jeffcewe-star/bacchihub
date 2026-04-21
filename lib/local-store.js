export function getLocalCollection(key, fallback = []) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(`bacchi:${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveLocalCollection(key, value) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`bacchi:${key}`, JSON.stringify(value));
}

export function createLocalRecord(key, payload) {
  const current = getLocalCollection(key, []);
  const record = {
    id: payload.id || `local-${Date.now()}`,
    created_at: payload.created_at || new Date().toISOString(),
    ...payload,
  };
  const next = [record, ...current];
  saveLocalCollection(key, next);
  return record;
}
