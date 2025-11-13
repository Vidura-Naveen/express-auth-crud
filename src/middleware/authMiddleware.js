const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

exports.protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer '))
      return res.status(401).json({ message: 'Not authorized, token missing' });

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET not set in environment');

    const decoded = jwt.verify(token, secret); // decoded contains payload we sign
    // decoded expected to include: id and (optionally) role
    const user = await User.findById(decoded.id).select('-password').populate('role');
    if (!user) return res.status(401).json({ message: 'User not found' });

    // attach user to request (including role object)
    req.user = user;
    next();
  } catch (err) {
    console.error(err);
    return res.status(401).json({ message: 'Not authorized: ' + (err.message || 'invalid token') });
  }
};
