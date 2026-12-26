const { sendError } = require('../utils/apiResponse');

function authorizeRoles(...allowedRoles) {
  return function roleGuard(req, res, next) {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(res, 'Forbidden: insufficient permissions', 403);
    }
    return next();
  };
}

module.exports = authorizeRoles;
