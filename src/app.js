const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middlewares/error.middleware');
const { apiLimiter } = require('./middlewares/rateLimiter.middleware');

const app = express();

// Security HTTP Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allows mobile apps & frontends to load uploaded PDFs and images
  })
);

// Enable CORS
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Logging in dev mode
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Body parsers
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Serve static uploaded files (PDFs, images, thumbnails, covers)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Apply rate limiting to all /api requests
app.use('/api', apiLimiter);

// Welcome Root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🎓 Welcome to StudyHub REST API Backend!',
    version: '1.0.0',
  });
});

// Mount Main API Router
app.use('/api/v1', routes);

// 404 Catch-all handler
app.use(notFoundHandler);

// Centralized error handler
app.use(errorHandler);

module.exports = app;
