const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorMiddleware');
const { successResponse } = require('./utils/apiResponse');
const { getUploadsRoot } = require('./utils/uploadPath');

const app = express();

if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
  app.set('trust proxy', 1);
}

// Connect eagerly in standalone server mode; serverless mode connects lazily per request
if (!process.env.VERCEL) {
  connectDB();
}

// Security & Utility Middleware
app.use(
  helmet({
    crossOriginResourcePolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://accounts.google.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://accounts.google.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'https://lh3.googleusercontent.com'],
        connectSrc: ["'self'", 'https://accounts.google.com'],
        frameSrc: ["'self'", 'https://accounts.google.com']
      }
    }
  })
);

const vercelOrigins = [
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''
].filter(Boolean);

const configuredOrigins = Array.from(
  new Set([
    ...(process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean),
    ...vercelOrigins
  ])
);

const allowedOrigins =
  process.env.NODE_ENV === 'production'
    ? configuredOrigins
    : Array.from(
        new Set([
          ...configuredOrigins,
          'http://localhost:5173',
          'http://127.0.0.1:5173',
          'http://localhost:5174',
          'http://127.0.0.1:5174'
        ])
      );

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

const { sanitizeInput } = require('./middleware/sanitizeMiddleware');

app.use(cookieParser());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(sanitizeInput);

// Serve static uploaded files safely
app.use(
  '/uploads',
  express.static(getUploadsRoot(), {
    dotfiles: 'ignore',
    etag: true,
    extensions: ['pdf'],
    index: false,
    setHeaders: (res) => {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment');
      res.setHeader('X-Content-Type-Options', 'nosniff');
    }
  })
);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per window
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/api/health', async (req, res) => {
  let database = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  if (database !== 'connected') {
    try {
      await connectDB();
      database = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    } catch (err) {
      database = `error: ${err.message}`;
    }
  }
  return successResponse(res, {
    status: 'healthy',
    database,
    timestamp: new Date().toISOString(),
    service: 'CareerCopilot API'
  });
});

// Ensure MongoDB connection is ready before API route handlers (serverless-safe)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// API Routes
const resumeRoutes = require('./routes/resumeRoutes');
const jobRoutes = require('./routes/jobRoutes');
const aiRoutes = require('./routes/aiRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/applications', applicationRoutes);

// Structured 404 for unmatched API routes
app.use('/api', (req, res) => {
  return res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'API route not found' }
  });
});

// Serve built React client in single-service non-Vercel deployments
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
const clientIndexHtml = path.join(clientDistPath, 'index.html');
if (
  !process.env.VERCEL &&
  process.env.NODE_ENV === 'production' &&
  process.env.SERVE_CLIENT !== 'false' &&
  fs.existsSync(clientIndexHtml)
) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    return res.sendFile(clientIndexHtml);
  });
}

// Centralized Error Middleware
app.use(errorHandler);

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
}

module.exports = app;
