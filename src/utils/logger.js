const environment = require('../config/environment');

/**
 * Get current ISO timestamp formatted for logs
 */
const getTimestamp = () => new Date().toISOString();

/**
 * Format message with log level, timestamp, and any attached objects/arguments
 */
const formatMessage = (level, message, ...args) => {
  const formattedArgs = args.length > 0
    ? ' ' + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg, null, 2) : arg).join(' ')
    : '';
  return `[${getTimestamp()}] [${level.toUpperCase()}] ${message}${formattedArgs}`;
};

const logger = {
  /**
   * Log standard informative message
   */
  info: (message, ...args) => {
    console.log(formatMessage('INFO', message, ...args));
  },

  /**
   * Log warning message
   */
  warn: (message, ...args) => {
    console.warn(formatMessage('WARN', message, ...args));
  },

  /**
   * Log error message
   */
  error: (message, ...args) => {
    console.error(formatMessage('ERROR', message, ...args));
  },

  /**
   * Log debug message (no-op in production environment)
   */
  debug: (message, ...args) => {
    if (environment.nodeEnv === 'production') {
      return;
    }
    console.debug(formatMessage('DEBUG', message, ...args));
  },
};

module.exports = logger;
