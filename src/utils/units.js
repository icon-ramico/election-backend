// Parse human-friendly .env values.

// "10MB", "512KB", "1GB", "2048" (bytes) -> bytes
export function parseBytes(value, fallback) {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(B|KB|MB|GB)?\s*$/i.exec(value ?? '');
  if (!m) return fallback;
  const mult = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3 }[(m[2] ?? 'B').toUpperCase()];
  return Math.floor(Number(m[1]) * mult);
}

// "1h", "30m", "45s", "7d", "3600" (seconds) -> seconds
export function parseSeconds(value, fallback) {
  const m = /^\s*(\d+)\s*(s|m|h|d)?\s*$/i.exec(value ?? '');
  if (!m) return fallback;
  return Number(m[1]) * { s: 1, m: 60, h: 3600, d: 86400 }[(m[2] ?? 's').toLowerCase()];
}
