const mongoose = require('mongoose');
const environment = require('./environment');
const logger = require('../utils/logger');

// Set mongoose strictQuery option to false (preparing for Mongoose v7/v8 query casting)
mongoose.set('strictQuery', false);

// Connection event listeners
mongoose.connection.on('connected', () => {
  logger.info('MongoDB connection established successfully.');
});

mongoose.connection.on('error', (err) => {
  logger.error(`MongoDB connection error: ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB connection disconnected.');
});

/**
 * Connect to MongoDB with automatic retry logic.
 * @param {number} maxRetries Maximum retry attempts (default: 3)
 * @param {number} retryDelayMs Delay between retries in milliseconds (default: 5000)
 * @returns {Promise<mongoose.Connection>} Mongoose connection instance
 */
const connectDB = async (maxRetries = 3, retryDelayMs = 5000) => {
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      attempt++;
      logger.info(`Attempting MongoDB connection (attempt ${attempt}/${maxRetries})...`);

      const conn = await mongoose.connect(environment.mongodbUri, {
        serverSelectionTimeoutMS: 5000,
      });

      logger.info(`MongoDB connected successfully to host: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      logger.error(`MongoDB connection failed (attempt ${attempt}/${maxRetries}): ${err.message}`);

      if (attempt >= maxRetries) {
        throw new Error(`Failed to connect to MongoDB after ${maxRetries} attempts: ${err.message}`);
      }

      logger.info(`Retrying MongoDB connection in ${retryDelayMs / 1000} seconds...`);
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    }
  }
};

module.exports = { connectDB };
