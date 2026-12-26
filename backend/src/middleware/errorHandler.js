const env = require('../config/env');
const { sendError } = require('../utils/apiResponse');

function errorHandler(err, _req, res, _next) {
  // Handle malformed JSON body errors from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 'Malformed JSON payload', 400);
  }

  const statusCode = err.isOperational && err.statusCode ? err.statusCode : 500;
  const message =
    statusCode < 500
      ? err.message
      : env.nodeEnv === 'production'
        ? 'Internal server error'
        : err.message || 'Internal server error';

  // Log server-side diagnostic info without exposing secrets
  console.error(`[ERROR] ${statusCode} - ${err.message}`);
  if (env.nodeEnv !== 'production' && statusCode >= 500 && err.stack) {
    console.error(err.stack);
  }

  return sendError(res, message, statusCode);
}

module.exports = errorHandler;
