import net from 'node:net';

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

function isPrivateOrLoopbackHost(hostname) {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }

  const ipType = net.isIP(lower.replace(/^\[|\]$/g, ''));
  if (ipType === 4) {
    const parts = lower.split('.').map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
  }
  if (ipType === 6) {
    const stripped = lower.replace(/^\[|\]$/g, '');
    if (stripped === '::1' || stripped.startsWith('fc') || stripped.startsWith('fd') || stripped.startsWith('fe80')) {
      return true;
    }
  }
  return false;
}

export function isValidPublicHttpUrl(raw) {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return false;

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) return false;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return false;
    if (isPrivateOrLoopbackHost(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

export function isValidThumbnailOrAsset(raw) {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  // Local static assets or uploaded files
  if (
    trimmed.startsWith('/projects/') ||
    trimmed.startsWith('/covers/') ||
    trimmed.startsWith('/uploads/')
  ) {
    return !trimmed.includes('..');
  }
  // Safe data URL raster images (when uploaded without multipart)
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= 2_500_000;
  }
  return isValidPublicHttpUrl(trimmed);
}

export function sanitizeText(value, maxLen = 600) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}
