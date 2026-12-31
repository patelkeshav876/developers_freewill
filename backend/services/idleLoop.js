/**
 * Shared idle-aware background loop & stale in-memory state pruner.
 * Keeps ticks crisp during active rooms/jobs and relaxes cleanly when idle
 * to reduce Render CPU/instance wake overhead.
 */

export function pruneStaleMap(map, ttlMs, now = Date.now()) {
  if (!map || typeof map.entries !== 'function') return 0;
  let removed = 0;
  for (const [key, value] of map.entries()) {
    const ts =
      typeof value === 'number'
        ? value
        : value?.updatedAt ?? value?.lastSeen ?? value?.finishedAt ?? value?.createdAt ?? 0;
    if (ts > 0 && now - ts >= ttlMs) {
      map.delete(key);
      removed += 1;
    }
  }
  return removed;
}

export function createAdaptiveLoop({
  activeIntervalMs = 250,
  idleIntervalMs = 2500,
  pruneIntervalMs = 60_000,
  hasWork = () => false,
  onTick = async () => {},
  onPrune = () => {},
  nowFn = () => Date.now(),
} = {}) {
  let running = false;
  let timer = null;
  let lastPruneAt = nowFn();
  let tickCount = 0;
  let pruneCount = 0;
  let currentDelayMs = idleIntervalMs;

  function scheduleNext() {
    if (!running) return;
    currentDelayMs = hasWork() ? activeIntervalMs : idleIntervalMs;
    timer = setTimeout(runOnce, currentDelayMs);
    if (typeof timer.unref === 'function') {
      timer.unref();
    }
  }

  async function runOnce() {
    if (!running) return;
    try {
      tickCount += 1;
      await onTick();
    } finally {
      const now = nowFn();
      if (now - lastPruneAt >= pruneIntervalMs) {
        lastPruneAt = now;
        pruneCount += 1;
        try {
          onPrune(now);
        } catch {
          // Best-effort cleanup
        }
      }
      scheduleNext();
    }
  }

  return {
    start() {
      if (running) return;
      running = true;
      lastPruneAt = nowFn();
      scheduleNext();
    },
    stop() {
      running = false;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    },
    getState() {
      return {
        running,
        currentDelayMs,
        tickCount,
        pruneCount,
      };
    },
  };
}
