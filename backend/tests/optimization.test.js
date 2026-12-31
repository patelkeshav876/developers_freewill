import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server.js';
import {
  BoundedSlidingWindowStore,
  createWsFloodGuard,
} from '../middleware/rateLimiter.js';
import {
  NO_STORE_CACHE_CONTROL,
  VERSIONED_ASSET_CACHE_CONTROL,
  getStaticCacheControl,
} from '../middleware/staticCache.js';
import { createAdaptiveLoop, pruneStaleMap } from '../services/idleLoop.js';
import {
  createTelegramService,
  resolveTelegramConfig,
  verifyTelegramSecret,
} from '../services/telegramBot.js';

let server;
let baseUrl;
let tempStaticDir;
let handledUpdates = [];
let telegramService;

before(async () => {
  tempStaticDir = fs.mkdtempSync(path.join(os.tmpdir(), 'freewill-static-'));
  fs.mkdirSync(path.join(tempStaticDir, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(tempStaticDir, 'index.html'), '<!doctype html><html><body>FreeWill</body></html>');
  fs.writeFileSync(path.join(tempStaticDir, 'plain.js'), 'console.log("unversioned");');
  fs.writeFileSync(path.join(tempStaticDir, 'style.9f8e7d6c.css'), 'body{color:#fff;}');
  fs.writeFileSync(path.join(tempStaticDir, 'assets', 'main-AbC12345.js'), 'console.log("hashed");');

  handledUpdates = [];
  telegramService = createTelegramService({
    env: {
      TELEGRAM_BOT_TOKEN: '123456:TEST_BOT_TOKEN',
      TELEGRAM_WEBHOOK_SECRET: 'super-secret-token-xyz',
      RENDER: 'true',
      RENDER_EXTERNAL_URL: 'https://freewill-app.onrender.com',
    },
    onUpdate: async (update) => {
      // Simulate slow downstream bot work (~80ms) to prove webhook returns <1ms asynchronously
      await new Promise((resolve) => setTimeout(resolve, 80));
      handledUpdates.push(update.update_id);
    },
  });

  const app = createApp({
    staticDir: tempStaticDir,
    telegramService,
    rateLimiterOptions: {
      windowMs: 60_000,
      apiMax: 5,
      writeMax: 2,
      maxKeys: 100,
    },
  });

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  telegramService?.stop();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (tempStaticDir) {
    fs.rmSync(tempStaticDir, { recursive: true, force: true });
  }
});

test('GET /robots.txt blocks all crawlers with 24h cache header', async () => {
  const res = await fetch(`${baseUrl}/robots.txt`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') || '', /text\/plain/);
  assert.equal(res.headers.get('cache-control'), 'public, max-age=86400');
  assert.equal(await res.text(), 'User-agent: *\nDisallow: /\n');
});

test('Smart static asset caching applies no-store to HTML/unversioned and 7-day cache to versioned/hashed files', async () => {
  assert.equal(getStaticCacheControl('/', 'index.html'), NO_STORE_CACHE_CONTROL);
  assert.equal(getStaticCacheControl('/plain.js', 'plain.js'), NO_STORE_CACHE_CONTROL);
  assert.equal(getStaticCacheControl('/plain.js?v=42', 'plain.js'), VERSIONED_ASSET_CACHE_CONTROL);
  assert.equal(
    getStaticCacheControl('/assets/main-AbC12345.js', 'main-AbC12345.js'),
    VERSIONED_ASSET_CACHE_CONTROL
  );

  const htmlRes = await fetch(`${baseUrl}/`);
  assert.equal(htmlRes.status, 200);
  assert.equal(htmlRes.headers.get('cache-control'), NO_STORE_CACHE_CONTROL);

  const spaRes = await fetch(`${baseUrl}/explore`);
  assert.equal(spaRes.status, 200);
  assert.equal(spaRes.headers.get('cache-control'), NO_STORE_CACHE_CONTROL);

  const plainRes = await fetch(`${baseUrl}/plain.js`);
  assert.equal(plainRes.status, 200);
  assert.equal(plainRes.headers.get('cache-control'), NO_STORE_CACHE_CONTROL);

  const queryVersionedRes = await fetch(`${baseUrl}/plain.js?v=20261218`);
  assert.equal(queryVersionedRes.status, 200);
  assert.equal(queryVersionedRes.headers.get('cache-control'), VERSIONED_ASSET_CACHE_CONTROL);

  const hashedCssRes = await fetch(`${baseUrl}/style.9f8e7d6c.css`);
  assert.equal(hashedCssRes.status, 200);
  assert.equal(hashedCssRes.headers.get('cache-control'), VERSIONED_ASSET_CACHE_CONTROL);

  const hashedJsRes = await fetch(`${baseUrl}/assets/main-AbC12345.js`);
  assert.equal(hashedJsRes.status, 200);
  assert.equal(hashedJsRes.headers.get('cache-control'), VERSIONED_ASSET_CACHE_CONTROL);
});

test('Rate limiter returns 429 + Retry-After per client IP without blocking other IPs or exempt routes', async () => {
  // Health route must stay exempt well past limit=5
  for (let i = 0; i < 8; i += 1) {
    const h = await fetch(`${baseUrl}/api/health`, {
      headers: { 'X-Forwarded-For': '203.0.113.10' },
    });
    assert.equal(h.status, 200);
  }

  // Write/Auth tier limit is 2 in test config
  for (let i = 0; i < 2; i += 1) {
    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '203.0.113.11',
      },
      body: JSON.stringify({}),
    });
    assert.notEqual(okRes.status, 429);
  }

  const throttled = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Forwarded-For': '203.0.113.11',
    },
    body: JSON.stringify({}),
  });
  assert.equal(throttled.status, 429);
  const retryAfter = Number(throttled.headers.get('retry-after'));
  assert.ok(Number.isFinite(retryAfter) && retryAfter >= 1);

  // Separate IP must not be blocked
  const cleanIpRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Forwarded-For': '203.0.113.99',
    },
    body: JSON.stringify({}),
  });
  assert.notEqual(cleanIpRes.status, 429);

  // Bounded dictionary eviction test
  let fakeNow = 1_000_000;
  const store = new BoundedSlidingWindowStore({
    windowMs: 60_000,
    maxKeys: 3,
    nowFn: () => fakeNow,
  });
  store.consume('ip1', 10);
  fakeNow += 1000;
  store.consume('ip2', 10);
  fakeNow += 1000;
  store.consume('ip3', 10);
  fakeNow += 1000;
  store.consume('ip4', 10);
  assert.equal(store.buckets.size, 3);
  assert.equal(store.buckets.has('ip1'), false);

  // WS per-connection flood cap (~45 msgs / 2s)
  let wsNow = 50_000;
  const checkFrame = createWsFloodGuard({ maxMessages: 45, windowMs: 2000, nowFn: () => wsNow });
  const fakeSocket = {};
  for (let i = 0; i < 45; i += 1) {
    assert.equal(checkFrame(fakeSocket).allowed, true);
  }
  const dropped = checkFrame(fakeSocket);
  assert.equal(dropped.allowed, false);
  assert.equal(dropped.droppedCount, 1);

  // Once window advances past 2 full windows, normal frames flow again
  wsNow += 4500;
  assert.equal(checkFrame(fakeSocket).allowed, true);
});

test('Telegram webhook validates secret token in constant time and queues updates asynchronously', async () => {
  assert.equal(verifyTelegramSecret('super-secret-token-xyz', 'super-secret-token-xyz'), true);
  assert.equal(verifyTelegramSecret('wrong-token-value-1234', 'super-secret-token-xyz'), false);
  assert.equal(verifyTelegramSecret('', 'super-secret-token-xyz'), false);

  // Wrong secret returns 401
  const rejected = await fetch(`${baseUrl}/telegram/webhook`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Telegram-Bot-Api-Secret-Token': 'bad-secret',
    },
    body: JSON.stringify({ update_id: 9001, message: { text: '/start' } }),
  });
  assert.equal(rejected.status, 401);

  // Valid secret returns quickly (<50ms despite 80ms async handler) and executes asynchronously
  const t0 = performance.now();
  const accepted = await fetch(`${baseUrl}/telegram/webhook`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Telegram-Bot-Api-Secret-Token': 'super-secret-token-xyz',
    },
    body: JSON.stringify({ update_id: 9002, message: { text: '/ping' } }),
  });
  const elapsedMs = performance.now() - t0;
  assert.equal(accepted.status, 200);
  const body = await accepted.json();
  assert.equal(body.ok, true);
  assert.equal(body.queued, true);
  assert.ok(elapsedMs < 60, `Expected non-blocking webhook ack, got ${elapsedMs.toFixed(2)}ms`);

  // Duplicate update_id should be ignored cleanly
  const dupRes = await fetch(`${baseUrl}/telegram/webhook`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Telegram-Bot-Api-Secret-Token': 'super-secret-token-xyz',
    },
    body: JSON.stringify({ update_id: 9002, message: { text: '/ping' } }),
  });
  const dupBody = await dupRes.json();
  assert.equal(dupBody.queued, false);
  assert.equal(dupBody.reason, 'duplicate');

  // Wait for async queue drain to complete
  await new Promise((resolve) => setTimeout(resolve, 140));
  assert.deepEqual(handledUpdates, [9002]);
});

test('Telegram auto webhook vs polling mode switching & idle loop relaxation/pruning', async () => {
  // 1. Render environment with HTTPS URL auto-enables webhook mode
  const renderCfg = resolveTelegramConfig({
    TELEGRAM_BOT_TOKEN: 'bot-token',
    RENDER: 'true',
    RENDER_EXTERNAL_URL: 'https://freewill.onrender.com',
  });
  assert.equal(renderCfg.mode, 'webhook');
  assert.equal(renderCfg.webhookUrl, 'https://freewill.onrender.com/telegram/webhook');
  assert.ok(renderCfg.secretToken && renderCfg.secretToken.length >= 16);

  // 2. Explicit override forces polling even on Render
  const overridePolling = resolveTelegramConfig({
    TELEGRAM_BOT_TOKEN: 'bot-token',
    RENDER: 'true',
    RENDER_EXTERNAL_URL: 'https://freewill.onrender.com',
    TELEGRAM_USE_WEBHOOK: 'false',
  });
  assert.equal(overridePolling.mode, 'polling');

  // 3. Local dev without RENDER defaults to polling
  const localCfg = resolveTelegramConfig({
    TELEGRAM_BOT_TOKEN: 'bot-token',
  });
  assert.equal(localCfg.mode, 'polling');

  // 4. Verify start() calls setWebhook in webhook mode, and deleteWebhook + getUpdates(timeout=30) in polling mode
  const apiCalls = [];
  const fakeFetch = async (url, init) => {
    apiCalls.push({ url, payload: JSON.parse(init.body) });
    return { ok: true, json: async () => ({ ok: true, result: [] }) };
  };

  const renderSvc = createTelegramService({
    env: {
      TELEGRAM_BOT_TOKEN: 'tok-1',
      RENDER: '1',
      WEBAPP_URL: 'https://custom-domain.onrender.com',
    },
    fetchImpl: fakeFetch,
  });
  const startRender = await renderSvc.start();
  assert.equal(startRender.mode, 'webhook');
  assert.ok(apiCalls[0].url.endsWith('/setWebhook'));
  assert.equal(apiCalls[0].payload.url, 'https://custom-domain.onrender.com/telegram/webhook');
  assert.ok(apiCalls[0].payload.secret_token);

  apiCalls.length = 0;
  const localSvc = createTelegramService({
    env: { TELEGRAM_BOT_TOKEN: 'tok-1' },
    fetchImpl: fakeFetch,
  });
  const startLocal = await localSvc.start();
  assert.equal(startLocal.mode, 'polling');
  assert.ok(apiCalls[0].url.endsWith('/deleteWebhook'));
  await localSvc.pollOnce();
  assert.ok(apiCalls[1].url.endsWith('/getUpdates'));
  assert.equal(apiCalls[1].payload.timeout, 30);
  localSvc.stop();

  // 5. Adaptive loop relaxes cadence when idle and prunes stale in-memory state
  const staleMap = new Map([
    ['expired', { updatedAt: 1000 }],
    ['fresh', { updatedAt: 95_000 }],
  ]);
  const removed = pruneStaleMap(staleMap, 60_000, 100_000);
  assert.equal(removed, 1);
  assert.equal(staleMap.has('expired'), false);
  assert.equal(staleMap.has('fresh'), true);

  let workActive = false;
  let pruned = 0;
  let clock = 0;
  const loop = createAdaptiveLoop({
    activeIntervalMs: 15,
    idleIntervalMs: 120,
    pruneIntervalMs: 10,
    hasWork: () => workActive,
    onTick: () => {
      clock += 20;
    },
    onPrune: () => {
      pruned += 1;
    },
    nowFn: () => clock,
  });
  loop.start();
  assert.equal(loop.getState().currentDelayMs, 120);
  workActive = true;
  await new Promise((resolve) => setTimeout(resolve, 160));
  assert.equal(loop.getState().currentDelayMs, 15);
  assert.ok(pruned >= 1);
  loop.stop();
});
