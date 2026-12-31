/**
 * Zero-overhead O(1) in-memory two-bucket sliding-window rate limiter.
 * Zero database calls, bounded dictionary capacity with stale/LRU eviction.
 */

const STATIC_EXT_RE =
  /\.(?:js|mjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|mp3|wav|ogg|flac|mp4|webm|pdf|txt|xml|json)$/i;

/**
 * Extract the client IP using the first hop of X-Forwarded-For, falling back to Express/socket IP.
 */
export function extractClientIp(req) {
  const xff = req.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim().length > 0) {
    const firstHop = xff.split(',')[0].trim();
    if (firstHop) return firstHop;
  }
  return req.ip || req.socket?.remoteAddress || '127.0.0.1';
}

/**
 * Routes exempt from rate limiting so health probes, crawlers, webhooks,
 * static assets, and media/range streaming never fail or get throttled.
 */
export function isRateLimitExempt(req) {
  const rawPath = (req.path || req.originalUrl || '/').split('?')[0];

  if (
    rawPath === '/robots.txt' ||
    rawPath === '/api/health' ||
    rawPath === '/health' ||
    rawPath === '/healthz' ||
    rawPath === '/telegram/webhook' ||
    rawPath.startsWith('/telegram/')
  ) {
    return true;
  }

  // Range / media streaming requests
  if (req.headers?.range) {
    return true;
  }

  if (
    rawPath.startsWith('/uploads/') ||
    rawPath.startsWith('/assets/') ||
    rawPath.startsWith('/music/') ||
    rawPath.startsWith('/covers/') ||
    rawPath.startsWith('/backgrounds/') ||
    rawPath.startsWith('/stream/') ||
    rawPath.startsWith('/api/media/')
  ) {
    return true;
  }

  if (
    (req.method === 'GET' || req.method === 'HEAD') &&
    !rawPath.startsWith('/api/') &&
    (rawPath === '/' || STATIC_EXT_RE.test(rawPath))
  ) {
    return true;
  }

  return false;
}

function isWriteOrAuthRoute(req) {
  const rawPath = (req.path || req.originalUrl || '/').split('?')[0];
  if (rawPath.startsWith('/api/auth') || rawPath.startsWith('/admin') || rawPath.startsWith('/api/admin')) {
    return true;
  }
  const method = (req.method || 'GET').toUpperCase();
  return method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS';
}

/**
 * Bounded O(1) sliding-window counter store (approximate 2-bucket sliding window).
 */
export class BoundedSlidingWindowStore {
  constructor({ windowMs = 60_000, maxKeys = 10_000, nowFn = () => Date.now() } = {}) {
    this.windowMs = windowMs;
    this.maxKeys = maxKeys;
    this.nowFn = nowFn;
    this.buckets = new Map();
  }

  consume(key, limit) {
    const now = this.nowFn();
    const winStart = Math.floor(now / this.windowMs) * this.windowMs;
    const elapsedInCurrent = now - winStart;
    const prevWeight = Math.max(0, (this.windowMs - elapsedInCurrent) / this.windowMs);

    let entry = this.buckets.get(key);
    if (!entry) {
      if (this.buckets.size >= this.maxKeys) {
        this.evictStaleOrOldest(now);
      }
      entry = { windowStart: winStart, currCount: 0, prevCount: 0, lastSeen: now };
    } else {
      // Refresh LRU insertion order in O(1)
      this.buckets.delete(key);
      if (winStart - entry.windowStart >= this.windowMs * 2) {
        entry.prevCount = 0;
        entry.currCount = 0;
        entry.windowStart = winStart;
      } else if (winStart > entry.windowStart) {
        entry.prevCount = entry.currCount;
        entry.currCount = 0;
        entry.windowStart = winStart;
      }
      entry.lastSeen = now;
    }

    const estimatedCount = entry.prevCount * prevWeight + entry.currCount;
    if (estimatedCount + 1 > limit) {
      this.buckets.set(key, entry);
      const retryAfterMs = Math.max(1000, this.windowMs - elapsedInCurrent);
      return {
        allowed: false,
        remaining: 0,
        limit,
        retryAfterSec: Math.ceil(retryAfterMs / 1000),
      };
    }

    entry.currCount += 1;
    this.buckets.set(key, entry);

    const remaining = Math.max(0, Math.floor(limit - (entry.prevCount * prevWeight + entry.currCount)));
    return {
      allowed: true,
      remaining,
      limit,
      retryAfterSec: 0,
    };
  }

  /**
   * Prune expired buckets in-place. Returns number of removed keys.
   */
  prune(now = this.nowFn()) {
    const staleThreshold = this.windowMs * 2;
    let removed = 0;
    for (const [k, entry] of this.buckets) {
      if (now - entry.lastSeen >= staleThreshold) {
        this.buckets.delete(k);
        removed += 1;
      } else {
        // Because Map retains most-recently-touched insertion order, stop early once active entries begin.
        break;
      }
    }
    return removed;
  }

  evictStaleOrOldest(now = this.nowFn()) {
    this.prune(now);
    while (this.buckets.size >= this.maxKeys) {
      const oldestKey = this.buckets.keys().next().value;
      if (oldestKey === undefined) break;
      this.buckets.delete(oldestKey);
    }
  }
}

/**
 * Create single zero-DB Express rate-limiting middleware.
 * Default limits: 120 req/min general API, 30 req/min auth/write/admin routes.
 */
export function createRateLimiter({
  windowMs = 60_000,
  apiMax = Number(process.env.RATE_LIMIT_API_MAX || 120),
  writeMax = Number(process.env.RATE_LIMIT_WRITE_MAX || 30),
  maxKeys = 10_000,
  nowFn = () => Date.now(),
} = {}) {
  const store = new BoundedSlidingWindowStore({ windowMs, maxKeys, nowFn });

  const middleware = (req, res, next) => {
    if (isRateLimitExempt(req)) {
      return next();
    }

    const tier = isWriteOrAuthRoute(req) ? 'write' : 'api';
    const limit = tier === 'write' ? writeMax : apiMax;
    const ip = extractClientIp(req);
    const result = store.consume(`${tier}:${ip}`, limit);

    res.setHeader('X-RateLimit-Limit', String(result.limit));
    res.setHeader('X-RateLimit-Remaining', String(result.remaining));

    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
      return res.status(429).json({
        message: 'Too many requests. Please slow down and try again shortly.',
        retryAfter: result.retryAfterSec,
      });
    }

    return next();
  };

  middleware.store = store;
  return middleware;
}

/**
 * Lightweight per-connection WebSocket flood guard (~45 msgs / 2s default).
 * Drops excess flood frames without disconnecting normal users.
 */
export function createWsFloodGuard({
  maxMessages = 45,
  windowMs = 2000,
  nowFn = () => Date.now(),
} = {}) {
  const connections = new WeakMap();

  return function checkFrame(socket) {
    const now = nowFn();
    const winStart = Math.floor(now / windowMs) * windowMs;
    const elapsed = now - winStart;
    const prevWeight = Math.max(0, (windowMs - elapsed) / windowMs);

    let state = connections.get(socket);
    if (!state) {
      state = { windowStart: winStart, currCount: 0, prevCount: 0, dropped: 0 };
      connections.set(socket, state);
    } else if (winStart - state.windowStart >= windowMs * 2) {
      state.prevCount = 0;
      state.currCount = 0;
      state.windowStart = winStart;
    } else if (winStart > state.windowStart) {
      state.prevCount = state.currCount;
      state.currCount = 0;
      state.windowStart = winStart;
    }

    const weighted = state.prevCount * prevWeight + state.currCount;
    if (weighted + 1 > maxMessages) {
      state.dropped += 1;
      return { allowed: false, droppedCount: state.dropped };
    }

    state.currCount += 1;
    return { allowed: true, droppedCount: state.dropped };
  };
}
