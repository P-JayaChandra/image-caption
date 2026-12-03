import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import captionRoutes from './routes/captionRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',')
    : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];

  app.use(
    cors({
      origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
          return callback(null, true);
        }
        return callback(new Error('CORS policy error: Origin not allowed.'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '60mb' }));
  app.use(express.urlencoded({ extended: true, limit: '60mb' }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
      success: false,
      error: 'Too many requests from this IP. Please try again after 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api/', apiLimiter);
  app.use('/api', captionRoutes);

  app.get('/', (req, res) => {
    res.json({
      message: 'Welcome to VisionSpeak AI Backend API',
      endpoints: {
        health: 'GET /api/health',
        options: 'GET /api/options',
        generateCaptions: 'POST /api/generate-captions',
      },
    });
  });

  app.use(errorHandler);
  return app;
}
