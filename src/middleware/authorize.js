const Role = require('../models/Role');

/**
 * authorize(['permA', 'permB']) -> middleware
 * If requiredPermissions array is empty or not provided, allows through (or you can change).
 */
const authorize = (requiredPermissions = []) => {
  return async (req, res, next) => {
    try {
      if (!req.user) return res.status(401).json({ message: 'Not authenticated' });

      const role = await Role.findById(req.user.role).populate('permissions');
      if (!role) return res.status(403).json({ message: 'Role not found' });

      const userPerms = role.permissions.map(p => p.name);

      // check: require every requiredPermissions exist in userPerms
      const hasAll = requiredPermissions.every(rp => userPerms.includes(rp));
      if (!hasAll) return res.status(403).json({ message: 'Forbidden: insufficient permissions' });

      next();
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  };
};

module.exports = authorize;
