const { sendError } = require('../utils/response');
const { ROLES } = require('../utils/constants');

/**
 * Authorize specified roles (e.g. 'admin', 'content_manager')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, {
        message: 'Authentication required before role verification.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return sendError(res, 403, {
        message: `Role (${req.user.role}) is not authorized to perform this action.`,
      });
    }

    next();
  };
};

module.exports = {
  authorize,
  requireAdmin: authorize(ROLES.ADMIN),
  requireStaff: authorize(ROLES.ADMIN, ROLES.CONTENT_MANAGER),
};
