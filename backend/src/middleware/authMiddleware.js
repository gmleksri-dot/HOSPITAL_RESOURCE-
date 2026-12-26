const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { sendError } = require('../utils/apiResponse');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 'Authentication token required', 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return sendError(res, 'Authentication token required', 401);
  }

  try {
    const decoded = jwt.verify(token, env.jwt.secret);
    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };
    return next();
  } catch {
    return sendError(res, 'Invalid or expired authentication token', 401);
  }
}

module.exports = authMiddleware;
