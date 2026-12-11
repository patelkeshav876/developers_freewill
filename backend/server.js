import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDatabase } from './config/db.js';
import { seedDatabaseIfEmpty } from './seed/seedData.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import userRoutes from './routes/userRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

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

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.use(express.json({ limit: '3mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Serve uploaded project thumbnails & avatars
  app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'freewill-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/users', userRoutes);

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
      app.listen(PORT, () => {
        console.log(`[FreeWill API] Listening on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('[FreeWill API] Startup failed:', err);
      process.exit(1);
    });
}
