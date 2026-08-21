const logger = require('../utils/logger');
const environment = require('../config/environment');

/**
 * 404 Not Found Middleware - catches unmatched routes and passes an error to next()
 */
const notFound = (req, res, next) => {
  const err = new Error(`Resource not found: ${req.method} ${req.originalUrl}`);
  res.status(404);
  next(err);
};

/**
 * Global Error Handler Middleware
 * Handles various error types (Mongoose, Express, JWT, standard Errors) and returns standardized error responses.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';
  let errors = null;

  // Log the error with request details
  logger.error(`Unhandled error on [${req.method} ${req.originalUrl}]:`, {
    message: err.message,
    name: err.name,
    code: err.code,
    stack: err.stack,
  });

  // Handle Mongoose Bad ObjectId / CastError
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value '${err.value}' provided for field '${err.path}'`;
  }

  // Handle Mongoose Duplicate Key Error (E11000)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicatedField = Object.keys(err.keyValue || {})[0];
    const duplicatedValue = err.keyValue ? err.keyValue[duplicatedField] : '';
    message = duplicatedField
      ? `Duplicate entry: '${duplicatedValue}' already exists for field '${duplicatedField}'`
      : 'Duplicate key error occurred';
  }

  // Handle Mongoose Schema Validation Errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    errors = Object.values(err.errors || {}).map((val) => ({
      field: val.path,
      message: val.message,
      value: val.value,
    }));
  }

  // Handle express-validator format error arrays if present
  if (err.array && typeof err.array === 'function') {
    statusCode = 400;
    message = 'Request validation failed';
    errors = err.array();
  }

  // Handle JWT Authentication Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired';
  }

  const responsePayload = {
    success: false,
    message: environment.isProduction && statusCode === 500 ? 'Internal Server Error' : message,
  };

  if (errors) {
    responsePayload.errors = errors;
  }

  // In development, include the full error stack for debugging
  if (environment.isDevelopment) {
    responsePayload.stack = err.stack;
  }

  return res.status(statusCode).json(responsePayload);
};

module.exports = {
  notFound,
  errorHandler,
};
