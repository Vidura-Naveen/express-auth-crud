const Permission = require('../models/Permission');

// Create new permission
exports.createPermission = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Permission name is required' });

    const existing = await Permission.findOne({ name });
    if (existing) return res.status(400).json({ message: 'Permission already exists' });

    const permission = await Permission.create({ name });
    res.status(201).json(permission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all permissions
exports.getPermissions = async (req, res) => {
  try {
    const permissions = await Permission.find();
    res.json(permissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
