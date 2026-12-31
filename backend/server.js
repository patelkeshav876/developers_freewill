import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectDatabase } from './config/db.js';
import { seedDatabaseIfEmpty } from './seed/seedData.js';
import { createRateLimiter } from './middleware/rateLimiter.js';
import {
  NO_STORE_CACHE_CONTROL,
  applySmartStaticCacheHeaders,
} from './middleware/staticCache.js';
import { createAdaptiveLoop } from './services/idleLoop.js';
import { createTelegramService } from './services/telegramBot.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import userRoutes from './routes/userRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_FRONTEND_DIST = path.resolve(__dirname, '../frontend/dist');

export function createApp(options = {}) {
  const app = express();
  app.set('trust proxy', 1);

  const telegramService =
    options.telegramService || createTelegramService({ env: options.env || process.env });
  const rateLimiter = createRateLimiter(options.rateLimiterOptions);

  app.locals.telegramService = telegramService;
  app.locals.rateLimiter = rateLimiter;

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  app.use(
    cors({
      origin: allowedOrigin.split(',').map((s) => s.trim()),
      credentials: true,
    })
  );

  // Stop search bots from hitting 404 and resetting Render's 15-minute idle timer
  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.type('text/plain').send('User-agent: *\nDisallow: /\n');
  });

  app.use(express.json({ limit: '3mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Exempt from general rate limits: verifies secret token in constant time and queues <1ms
  app.post('/telegram/webhook', (req, res) => {
    if (!telegramService.verifyWebhookRequest(req.headers)) {
      return res.status(401).json({ ok: false, message: 'Invalid webhook secret token.' });
    }
    const result = telegramService.enqueueUpdate(req.body);
    return res.status(200).json({ ok: true, ...result });
  });

  // Zero-DB O(1) in-memory sliding-window rate limiter across API routes
  app.use(rateLimiter);

  // Serve uploaded project thumbnails & avatars with smart versioning headers
  app.use(
    '/uploads',
    express.static(path.resolve(__dirname, 'uploads'), {
      etag: true,
      setHeaders: applySmartStaticCacheHeaders,
    })
  );

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'freewill-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/users', userRoutes);

  // Optional static frontend serving with strict HTML no-store & 7-day versioned caching
  const resolvedStaticDir =
    options.staticDir !== undefined
      ? options.staticDir
      : process.env.SERVE_FRONTEND !== 'false' && fs.existsSync(DEFAULT_FRONTEND_DIST)
        ? DEFAULT_FRONTEND_DIST
        : null;

  if (resolvedStaticDir && fs.existsSync(resolvedStaticDir)) {
    app.use(
      express.static(resolvedStaticDir, {
        index: false,
        etag: true,
        setHeaders: applySmartStaticCacheHeaders,
      })
    );

    const indexHtmlPath = path.join(resolvedStaticDir, 'index.html');
    app.get('*', (req, res, next) => {
      if (
        req.path.startsWith('/api') ||
        req.path.startsWith('/uploads') ||
        req.path.startsWith('/telegram') ||
        path.extname(req.path)
      ) {
        if (req.path === '/index.html' && fs.existsSync(indexHtmlPath)) {
          res.setHeader('Cache-Control', NO_STORE_CACHE_CONTROL);
          return res.sendFile(indexHtmlPath);
        }
        return next();
      }

      if (!fs.existsSync(indexHtmlPath)) {
        return next();
      }
      res.setHeader('Cache-Control', NO_STORE_CACHE_CONTROL);
      return res.sendFile(indexHtmlPath);
    });
  }

  // Error handler
  app.use((err, _req, res, _next) => {
    if (err.name === 'MulterError' || err.message?.includes('Only PNG')) {
      return res.status(400).json({ message: err.message });
    }
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ message: err.message });
    }
    console.error('[FreeWill API Error]', err);
    return res.status(500).json({ message: 'Internal server error.' });
  });

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMain) {
  const PORT = process.env.PORT || 5000;
  connectDatabase()
    .then(async () => {
      await seedDatabaseIfEmpty();
      const app = createApp();
      const { telegramService, rateLimiter } = app.locals;

      if (telegramService.config.enabled) {
        telegramService
          .start()
          .then((status) => console.log(`[FreeWill Telegram] Started in ${status.mode} mode`))
          .catch((err) => console.warn('[FreeWill Telegram] Startup skipped:', err.message));
      }

      // Relaxed background state pruner (no keep-alive pinger; Render sleeps cleanly when idle)
      const maintenanceLoop = createAdaptiveLoop({
        activeIntervalMs: 30_000,
        idleIntervalMs: 5 * 60_000,
        pruneIntervalMs: 60_000,
        hasWork: () => rateLimiter.store.buckets.size > 0 || telegramService.getStats().queueLength > 0,
        onPrune: () => {
          rateLimiter.store.prune();
          telegramService.pruneState();
        },
      });
      maintenanceLoop.start();

      app.listen(PORT, () => {
        console.log(`[FreeWill API] Listening on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('[FreeWill API] Startup failed:', err);
      process.exit(1);
    });
}
