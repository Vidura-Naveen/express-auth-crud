const express = require('express');
const router = express.Router();
const { createPermission, getPermissions } = require('../controllers/permissionController');
const { protect } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');

// Example: only super_admin can manage permissions
router.post('/', protect, authorize(['manage_permissions']), createPermission);
router.get('/', protect, authorize(['view_permissions']), getPermissions);

module.exports = router;
