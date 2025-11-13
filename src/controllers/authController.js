// controllers/authController.js
const User = require('../models/userModel');
const Role = require('../models/Role');
const jwt = require('jsonwebtoken');

function signToken(user) {
  const payload = { id: user._id, role: user.role };
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  if (!secret) throw new Error('JWT_SECRET not set');
  return jwt.sign(payload, secret, { expiresIn });
}

exports.register = async (req, res) => {
  try {
    const { name, email, password, role: roleInput } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Missing fields' });

    let role;

    // ✅ If role input is provided (by name or ID)
    if (roleInput) {
      role = await Role.findOne({
        $or: [{ _id: roleInput }, { name: roleInput }],
      });
      if (!role)
        return res.status(400).json({ message: 'Role not found' });
    } else {
      // ✅ Default role = guest_user
      role = await Role.findOne({ name: 'guest_user' });

      // If role doesn't exist, create it automatically
      if (!role) {
        role = await Role.create({
          name: 'guest_user',
          permissions: ['read_public_content'], // example default permission
        });
      }
    }

    // ✅ Create user with the found/created role
    const user = await User.create({
      name,
      email,
      password,
      role: role._id,
    });

    const token = signToken(user);
    res.status(201).json({
      message: 'User registered',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: role.name,
      },
    });
  } catch (err) {
    console.error(err);
    if (err.code === 11000)
      return res.status(400).json({ message: 'Email already exists' });
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Missing credentials' });

    const user = await User.findOne({ email }).populate('role');
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signToken(user);
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role.name,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
