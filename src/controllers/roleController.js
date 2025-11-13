const Role = require('../models/Role');
const Permission = require('../models/Permission');

// Create a new role with given permissions
exports.createRole = async (req, res) => {
  try {
    const { name, permissions } = req.body; // permissions = array of permission names

    if (!name) return res.status(400).json({ message: 'Role name is required' });

    // Get permission IDs
    let permissionDocs = [];
    if (permissions && permissions.length > 0) {
      permissionDocs = await Permission.find({ name: { $in: permissions } });
    }

    const role = await Role.create({
      name,
      permissions: permissionDocs.map(p => p._id)
    });

    res.status(201).json({
      message: 'Role created successfully',
      role
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update role's permissions
exports.updateRolePermissions = async (req, res) => {
  try {
    const { id } = req.params;
    const { permissions } = req.body;

    const role = await Role.findById(id);
    if (!role) return res.status(404).json({ message: 'Role not found' });

    const permissionDocs = await Permission.find({ name: { $in: permissions } });
    role.permissions = permissionDocs.map(p => p._id);
    await role.save();

    res.json({ message: 'Permissions updated successfully', role });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all roles with permissions
exports.getRoles = async (req, res) => {
  try {
    const roles = await Role.find().populate('permissions', 'name');
    res.json(roles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
