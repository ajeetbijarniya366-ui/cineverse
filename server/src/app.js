import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import { failure } from './utils/response.js';
import { MAX_UPLOAD_MB } from './middleware/upload.js';
import { configureCloudinary } from './utils/cloudinary.js';

import authRoutes from './routes/authRoutes.js';
import movieRoutes from './routes/movieRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import libraryRoutes from './routes/libraryRoutes.js';
import streamRoutes from './routes/streamRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

// A 450 MB video is ~54 chunk requests; retries can exceed the normal API limit.
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many upload requests. Please try again later.' },
});

export const createApp = () => {
  configureCloudinary();
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(cors({
    origin: (origin, callback) => {
      const allowed = process.env.CLIENT_URL?.split(',') || ['http://localhost:5173'];
      callback(null, !origin || allowed.includes(origin) || allowed.includes('*'));
    },
    credentials: true,
  }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(mongoSanitize());
  app.use(hpp({ whitelist: ['genres', 'languages', 'cast'] }));
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => res.json({ success: true, message: 'CINEVERSE API is running.', time: new Date().toISOString() }));
  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/movies', apiLimiter, movieRoutes);
  app.use('/api/categories', apiLimiter, categoryRoutes);
  app.use('/api/library', apiLimiter, libraryRoutes);
  app.use('/api/stream', apiLimiter, streamRoutes);
  app.use('/api/admin', apiLimiter, adminRoutes);
  app.use('/api/media', mediaRoutes);
  app.use('/api/uploads', uploadLimiter, uploadRoutes);

  const clientDist = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'), (error) => {
      if (error) next();
    });
  });

  app.use((req, res) => failure(res, 404, `Route not found: ${req.method} ${req.path}`));

  app.use((error, _req, res, _next) => {
    console.error(error);
    if (error.code === 'LIMIT_FILE_SIZE') return failure(res, 413, `Uploaded file is too large. Maximum size is ${MAX_UPLOAD_MB} MB.`);
    if (error.message?.includes('Only JPG')) return failure(res, 400, error.message);
    if (error.name === 'MongoServerError' && error.code === 11000) {
      return failure(res, 409, 'A record with these details already exists.');
    }
    if (error.name === 'ValidationError') {
      return failure(res, 400, 'Validation failed.', Object.values(error.errors).map((item) => item.message));
    }
    return failure(res, error.status || 500, error.message || 'Something went wrong.');
  });

  return app;
};