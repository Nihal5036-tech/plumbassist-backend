const app = require('./app');
const { connectDB } = require('./config/database');
const environment = require('./config/environment');
const logger = require('./utils/logger');

let server;

/**
 * Handle Uncaught Exceptions synchronously
 */
process.on('uncaughtException', (err) => {
  logger.error('CRITICAL: Uncaught Exception thrown:', err.message, err.stack);
  process.exit(1);
});

/**
 * Start the PlumbAssist HTTP server
 */
const startServer = async () => {
  try {
    // Validate required environment variables
    logger.info('Validating environment configuration...');
    environment.validate();

    // Connect to MongoDB database
    logger.info('Connecting to database...');
    await connectDB();

    // Start listening on configured port
    const PORT = environment.port;
    server = app.listen(PORT, () => {
      logger.info('====================================================');
      logger.info('  PlumbAssist Backend Server Started Successfully   ');
      logger.info(`  Port:        ${PORT}`);
      logger.info(`  Environment: ${environment.nodeEnv}`);
      logger.info(`  Health Check: http://localhost:${PORT}/api/health `);
      logger.info('====================================================');
    });
  } catch (err) {
    logger.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

/**
 * Handle Unhandled Promise Rejections
 */
process.on('unhandledRejection', (reason, promise) => {
  logger.error('CRITICAL: Unhandled Promise Rejection at:', promise, 'reason:', reason);
  if (server) {
    server.close(() => {
      logger.info('Server closed due to unhandled promise rejection.');
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

/**
 * Handle SIGTERM Graceful Shutdown
 */
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received. Initiating graceful shutdown...');
  if (server) {
    server.close(() => {
      logger.info('HTTP server closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
});

/**
 * Handle SIGINT Graceful Shutdown (e.g. Ctrl+C)
 */
process.on('SIGINT', () => {
  logger.info('SIGINT signal received. Initiating graceful shutdown...');
  if (server) {
    server.close(() => {
      logger.info('HTTP server closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
});

// Launch server
startServer();
