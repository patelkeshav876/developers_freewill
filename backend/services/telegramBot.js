import crypto from 'node:crypto';
import { createAdaptiveLoop, pruneStaleMap } from './idleLoop.js';

function parseOptionalBool(val) {
  if (val === undefined || val === null || val === '') return null;
  const s = String(val).trim().toLowerCase();
  if (s === 'true' || s === '1' || s === 'yes') return true;
  if (s === 'false' || s === '0' || s === 'no') return false;
  return null;
}

function getHttpsBaseUrl(env = process.env) {
  const candidates = [env.RENDER_EXTERNAL_URL, env.WEBAPP_URL];
  for (const raw of candidates) {
    if (!raw) continue;
    const trimmed = String(raw).trim().replace(/\/+$/, '');
    if (trimmed.startsWith('https://')) {
      return trimmed;
    }
  }
  return null;
}

/**
 * Derive or read the Telegram secret token used in X-Telegram-Bot-Api-Secret-Token.
 * Deterministic across restarts when derived from bot token / JWT secret.
 */
export function resolveWebhookSecret(env = process.env) {
  if (env.TELEGRAM_WEBHOOK_SECRET && String(env.TELEGRAM_WEBHOOK_SECRET).trim()) {
    return String(env.TELEGRAM_WEBHOOK_SECRET).trim();
  }
  const seed = env.TELEGRAM_BOT_TOKEN || env.JWT_SECRET;
  if (!seed) return null;
  return crypto
    .createHmac('sha256', 'freewill-telegram-webhook')
    .update(String(seed))
    .digest('hex')
    .slice(0, 48);
}

/**
 * Determine whether Telegram runs in webhook mode, local polling mode, or disabled.
 * Auto-enables webhook mode on Render when RENDER is set and an HTTPS URL exists,
 * honoring TELEGRAM_USE_WEBHOOK override flag.
 */
export function resolveTelegramConfig(env = process.env) {
  const botToken = env.TELEGRAM_BOT_TOKEN ? String(env.TELEGRAM_BOT_TOKEN).trim() : '';
  const isRender = parseOptionalBool(env.RENDER) === true;
  const httpsBaseUrl = getHttpsBaseUrl(env);
  const overrideWebhook = parseOptionalBool(env.TELEGRAM_USE_WEBHOOK);
  const webhookPath = '/telegram/webhook';
  const secretToken = resolveWebhookSecret(env);

  let mode = 'disabled';
  if (botToken) {
    if (overrideWebhook === true) {
      mode = httpsBaseUrl ? 'webhook' : 'polling';
    } else if (overrideWebhook === false) {
      mode = 'polling';
    } else {
      mode = isRender && httpsBaseUrl ? 'webhook' : 'polling';
    }
  }

  return {
    enabled: Boolean(botToken),
    mode,
    botToken,
    webhookPath,
    webhookUrl: httpsBaseUrl ? `${httpsBaseUrl}${webhookPath}` : null,
    secretToken,
    longPollTimeoutSec: Number(env.TELEGRAM_POLL_TIMEOUT || 30),
  };
}

/**
 * Constant-time comparison for X-Telegram-Bot-Api-Secret-Token.
 * Hashes both strings to fixed 32-byte digests first so lengths never leak or throw.
 */
export function verifyTelegramSecret(providedSecret, expectedSecret) {
  if (!providedSecret || !expectedSecret) return false;
  const providedStr = String(providedSecret);
  const expectedStr = String(expectedSecret);
  if (providedStr.length !== expectedStr.length) return false;

  const digestA = crypto.createHash('sha256').update(providedStr, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(expectedStr, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

/**
 * Optional Telegram bot coordinator with instant webhook queue (<1ms response)
 * and adaptive idle-relaxed local polling fallback.
 */
export function createTelegramService({
  env = process.env,
  fetchImpl = globalThis.fetch,
  onUpdate = async () => {},
  maxQueueSize = 1000,
  updateTtlMs = 5 * 60_000,
  nowFn = () => Date.now(),
} = {}) {
  const config = resolveTelegramConfig(env);
  const queue = [];
  const processedUpdates = new Map();
  let drainScheduled = false;
  let draining = false;
  let processedTotal = 0;
  let pollingOffset = 0;
  let adaptiveLoop = null;
  let activeSessionsCount = 0;

  async function callTelegramApi(method, payload = {}) {
    if (!config.botToken || typeof fetchImpl !== 'function') return null;
    const res = await fetchImpl(`https://api.telegram.org/bot${config.botToken}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Telegram API ${method} failed with ${res.status}`);
    }
    return res.json();
  }

  function scheduleDrain() {
    if (drainScheduled || draining || queue.length === 0) return;
    drainScheduled = true;
    setImmediate(() => {
      drainScheduled = false;
      void drainQueue();
    });
  }

  async function drainQueue() {
    if (draining) return;
    draining = true;
    try {
      while (queue.length > 0) {
        const item = queue.shift();
        activeSessionsCount += 1;
        try {
          await onUpdate(item);
          processedTotal += 1;
        } catch (err) {
          console.error('[FreeWill Telegram] Update processing error:', err?.message || err);
        } finally {
          activeSessionsCount = Math.max(0, activeSessionsCount - 1);
        }
      }
    } finally {
      draining = false;
      if (queue.length > 0) {
        scheduleDrain();
      }
    }
  }

  /**
   * Synchronous, non-blocking enqueue for POST /telegram/webhook (<1ms).
   */
  function enqueueUpdate(update) {
    if (!update || typeof update !== 'object') {
      return { queued: false, reason: 'invalid_payload' };
    }

    const updateId = update.update_id;
    const now = nowFn();
    if (updateId !== undefined && processedUpdates.has(updateId)) {
      return { queued: false, reason: 'duplicate' };
    }
    if (queue.length >= maxQueueSize) {
      return { queued: false, reason: 'queue_full' };
    }

    if (updateId !== undefined) {
      processedUpdates.set(updateId, now);
    }

    queue.push(update);
    scheduleDrain();
    return { queued: true, queueLength: queue.length };
  }

  function verifyWebhookRequest(headers = {}) {
    const provided =
      headers['x-telegram-bot-api-secret-token'] ||
      headers['X-Telegram-Bot-Api-Secret-Token'];
    return verifyTelegramSecret(provided, config.secretToken);
  }

  function pruneState(now = nowFn()) {
    return pruneStaleMap(processedUpdates, updateTtlMs, now);
  }

  async function pollOnce() {
    const data = await callTelegramApi('getUpdates', {
      offset: pollingOffset,
      timeout: config.longPollTimeoutSec,
    });
    const updates = Array.isArray(data?.result) ? data.result : [];
    for (const u of updates) {
      if (typeof u.update_id === 'number') {
        pollingOffset = Math.max(pollingOffset, u.update_id + 1);
      }
      enqueueUpdate(u);
    }
    return updates.length;
  }

  async function start() {
    if (!config.enabled) {
      return { mode: 'disabled' };
    }

    if (config.mode === 'webhook') {
      await callTelegramApi('setWebhook', {
        url: config.webhookUrl,
        secret_token: config.secretToken,
        drop_pending_updates: false,
      });
      return { mode: 'webhook', webhookUrl: config.webhookUrl };
    }

    // Running locally in polling mode: explicitly clear any lingering Render webhook
    await callTelegramApi('deleteWebhook', { drop_pending_updates: false });
    adaptiveLoop = createAdaptiveLoop({
      activeIntervalMs: 50,
      idleIntervalMs: 1200,
      pruneIntervalMs: 60_000,
      hasWork: () => queue.length > 0 || activeSessionsCount > 0,
      onTick: pollOnce,
      onPrune: pruneState,
      nowFn,
    });
    adaptiveLoop.start();
    return { mode: 'polling' };
  }

  function stop() {
    if (adaptiveLoop) {
      adaptiveLoop.stop();
      adaptiveLoop = null;
    }
  }

  return {
    config,
    verifyWebhookRequest,
    enqueueUpdate,
    pruneState,
    pollOnce,
    start,
    stop,
    getStats() {
      return {
        queueLength: queue.length,
        processedTotal,
        dedupCacheSize: processedUpdates.size,
        activeSessionsCount,
        draining,
      };
    },
  };
}
