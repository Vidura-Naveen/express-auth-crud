const User = require('../models/userModel');
const Role = require('../models/Role');

exports.getUsers = async (req, res) => {
  const users = await User.find().select('-password').populate('role');
  res.json(users);
};

exports.getUser = async (req, res) => {
  const u = await User.findById(req.params.id).select('-password').populate('role');
  if (!u) return res.status(404).json({ message: 'User not found' });
  res.json(u);
};

exports.createUser = async (req, res) => {
  const { name, email, password, role } = req.body;
  const user = await User.create({ name, email, password, role });
  res.status(201).json({ message: 'User created', user: { id: user._id, name: user.name, email: user.email } });
};

exports.updateUser = async (req, res) => {
  const data = { ...req.body };
  if (data.password) delete data.password; // password change separate flow
  const updated = await User.findByIdAndUpdate(req.params.id, data, { new: true }).select('-password').populate('role');
  if (!updated) return res.status(404).json({ message: 'User not found' });
  res.json(updated);
};

exports.deleteUser = async (req, res) => {
  const removed = await User.findByIdAndDelete(req.params.id);
  if (!removed) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User deleted' });
};

exports.assignRole = async (req, res) => {
  try {
    const { userId } = req.params;       // User ID from route
    const { role: roleInput } = req.body; // Role name or ID from body

    if (!roleInput) return res.status(400).json({ message: 'Role is required' });

    // Find role by name or ID
    const role = await Role.findOne({
      $or: [{ _id: roleInput }, { name: roleInput }],
    });

    if (!role) return res.status(404).json({ message: 'Role not found' });

    // Find user and update role
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.role = role._id;
    await user.save();

    res.json({
      message: `Role "${role.name}" assigned to user "${user.name}"`,
      user: { id: user._id, name: user.name, email: user.email, role: role.name },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};