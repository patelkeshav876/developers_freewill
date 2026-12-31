import path from 'node:path';

export const NO_STORE_CACHE_CONTROL = 'no-cache, no-store, must-revalidate';
export const VERSIONED_ASSET_CACHE_CONTROL = 'public, max-age=604800';

const HTML_EXT_RE = /\.html?$/i;
const HEX_HASH_RE = /\.[0-9a-f]{7,}\.[a-z0-9]{1,8}$/i;
const BUNDLER_HASH_RE = /-([A-Za-z0-9_-]{6,})\.[a-z0-9]{1,8}$/;

/**
 * Determine whether a static asset request is explicitly versioned
 * via `?v=...` query parameter or a bundler/content hash in its filename.
 */
export function isVersionedStaticAsset(requestUrl = '', filePath = '') {
  const [rawPathname, query = ''] = String(requestUrl).split('?');
  const extSource = filePath || rawPathname;
  const baseName = path.basename(extSource);

  if (!baseName || HTML_EXT_RE.test(baseName)) {
    return false;
  }

  // Explicit cache-busting query string (?v=...)
  if (query) {
    const params = new URLSearchParams(query);
    if (params.has('v') && params.get('v') !== '') {
      return true;
    }
  }

  // Hex content hash (e.g. main.9f8e7d6c.css)
  if (HEX_HASH_RE.test(baseName)) {
    return true;
  }

  // Vite / Rollup / Webpack hash (e.g. index-DX64hZAm.js) — require digit or uppercase to skip plain kebab names
  const match = baseName.match(BUNDLER_HASH_RE);
  if (match && (/[0-9]/.test(match[1]) || /[A-Z]/.test(match[1]))) {
    return true;
  }

  return false;
}

/**
 * Compute Cache-Control header value:
 * - HTML entry pages & unversioned files -> no-cache, no-store, must-revalidate
 * - Versioned (?v= or content-hashed) static files -> public, max-age=604800 (7 days)
 */
export function getStaticCacheControl(requestUrl = '', filePath = '') {
  return isVersionedStaticAsset(requestUrl, filePath)
    ? VERSIONED_ASSET_CACHE_CONTROL
    : NO_STORE_CACHE_CONTROL;
}

/**
 * Express `express.static` setHeaders helper & HTML response cache setter.
 */
export function applySmartStaticCacheHeaders(res, filePath = '') {
  const reqUrl = res.req?.originalUrl || res.req?.url || '';
  const header = getStaticCacheControl(reqUrl, filePath);
  res.setHeader('Cache-Control', header);
}
