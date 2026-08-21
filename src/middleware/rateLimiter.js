const rateLimit = require('express-rate-limit');

/**
 * Standard handler for rate limit exceeded responses
 * @param {string} message Custom message for the rate limit
 */
const createLimiterHandler = (message) => {
  return (req, res /*, next, options */) => {
    const retryAfter = req.rateLimit && req.rateLimit.resetTime
      ? Math.ceil((req.rateLimit.resetTime.getTime() - Date.now()) / 1000)
      : 900;

    res.status(429).json({
      success: false,
      message,
      retryAfterSeconds: Math.max(retryAfter, 1),
    });
  };
};

/**
 * General Limiter: 100 requests per 15 minutes per IP
 */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per 15 min
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  handler: createLimiterHandler('Too many requests from this IP. Please try again after 15 minutes.'),
});

/**
 * Auth Limiter: 10 requests per 15 minutes per IP (login, signup, token verification)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 auth requests per 15 min
  standardHeaders: true,
  legacyHeaders: false,
  handler: createLimiterHandler('Too many authentication attempts from this IP. Please try again after 15 minutes.'),
});

/**
 * Diagnosis Limiter: 20 requests per 15 minutes per IP (Gemini AI API calls)
 */
const diagnosisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 AI diagnosis requests per 15 min
  standardHeaders: true,
  legacyHeaders: false,
  handler: createLimiterHandler('Too many diagnosis requests. Please slow down and try again after 15 minutes.'),
});

/**
 * Search Limiter: 50 requests per 15 minutes per IP (Products & Plumbers searches)
 */
const searchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each IP to 50 search requests per 15 min
  standardHeaders: true,
  legacyHeaders: false,
  handler: createLimiterHandler('Too many search requests. Please try again after 15 minutes.'),
});

module.exports = {
  generalLimiter,
  authLimiter,
  diagnosisLimiter,
  searchLimiter,
};
