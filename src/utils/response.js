/**
 * Send a standardized success JSON response
 * @param {import('express').Response} res Express response object
 * @param {any} data Response payload
 * @param {string} message Optional success message
 * @param {number} statusCode HTTP status code (default: 200)
 */
const success = (res, data = null, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send a standardized error JSON response
 * @param {import('express').Response} res Express response object
 * @param {string} message Error message
 * @param {number} statusCode HTTP status code (default: 500)
 * @param {any} errors Optional validation errors or detailed error list
 */
const error = (res, message = 'Internal Server Error', statusCode = 500, errors = null) => {
  const payload = {
    success: false,
    message,
  };

  if (errors !== null && errors !== undefined) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
};

/**
 * Send a standardized paginated JSON response
 * @param {import('express').Response} res Express response object
 * @param {Array} data List of items for current page
 * @param {number} page Current page number (1-indexed)
 * @param {number} limit Number of items per page
 * @param {number} total Total count of matching items in database
 * @param {string} message Optional success message
 * @param {number} statusCode HTTP status code (default: 200)
 */
const paginated = (res, data = [], page = 1, limit = 10, total = 0, message = 'Data retrieved successfully', statusCode = 200) => {
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 10;
  const totalNum = parseInt(total, 10) || 0;
  const totalPages = Math.ceil(totalNum / limitNum) || 0;

  return res.status(statusCode).json({
    success: true,
    message,
    data,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: totalNum,
      pages: totalPages,
    },
  });
};

module.exports = {
  success,
  error,
  paginated,
};
