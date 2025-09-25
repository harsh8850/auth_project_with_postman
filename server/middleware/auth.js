const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  const header = req.header('Authorization');
  if (!header) return res.status(401).json({ message: 'No token, authorization denied' });

  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password -resetPasswordToken -resetPasswordExpires');
    if (!req.user) return res.status(401).json({ message: 'Invalid token - user missing' });
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token is not valid' });
  }
};
