const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

const environment = require('./config/environment');
const { generalLimiter } = require('./middleware/rateLimiter');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const diagnosisRoutes = require('./routes/diagnosisRoutes');
const productRoutes = require('./routes/productRoutes');

const app = express();

// Security HTTP headers
app.use(helmet());

// Cross-Origin Resource Sharing
app.use(cors({
  origin: environment.isDevelopment ? '*' : process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Gzip compression for response bodies
app.use(compression());

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// HTTP request logging
if (environment.nodeEnv !== 'test') {
  app.use(morgan(environment.isDevelopment ? 'dev' : 'combined'));
}

// Apply general rate limiter to all API endpoints
app.use('/api', generalLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: environment.nodeEnv,
    version: '1.0.0',
    uptime: `${Math.floor(process.uptime())}s`,
  });
});

// Welcome route for browser testing
app.get('/', (req, res) => {
  res.status(200).send('<h1>PlumbAssist API is running! 🔧</h1><p>Access endpoints at /api/... </p>');
});

// =================================================================
// Route Mounts (Placeholders for upcoming feature modules)
// =================================================================
// app.use('/api/v1/auth', authRoutes);
app.use('/api/diagnosis', diagnosisRoutes);
app.use('/api/products', productRoutes);
// app.use('/api/v1/plumbers', plumberRoutes);
// app.use('/api/v1/location', locationRoutes);

// Catch-all 404 handler for unknown routes
app.use(notFound);

// Centralized error handling middleware
app.use(errorHandler);

module.exports = app;
