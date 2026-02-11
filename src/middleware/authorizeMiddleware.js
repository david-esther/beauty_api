// middleware/authorizeMiddleware.js
const authorize = (roles = []) => {
  if (typeof roles === 'string') {
    roles = [roles];
  }

  return (req, res, next) => {
    // req.user should be set by auth middleware
    if (!req.user || !req.user.role) {
      return res.status(401).json({ msg: 'Unauthorized: User role not found' });
    }

    if (roles.length && !roles.includes(req.user.role)) {
      // user's role is not authorized
      return res.status(403).json({ msg: 'Forbidden: Access denied' });
    }

    // authentication and authorization successful
    next();
  };
};

module.exports = authorize;
