const express = require('express');
const router = express.Router();
const { createRole, getRoles, updateRolePermissions } = require('../controllers/roleController');
const { protect } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');

// Example: only super_admin can create roles
router.post('/', protect, authorize(['manage_roles']), createRole);
router.get('/', protect, authorize(['view_roles']), getRoles);
router.patch('/:id/permissions', protect, authorize(['manage_roles']), updateRolePermissions);

module.exports = router;
