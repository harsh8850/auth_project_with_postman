const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const authMiddleware = require('../middleware/auth');

router.post('/signup', async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = new User({ firstName, lastName, email: email.toLowerCase(), password: hashed });
    await user.save();

    res.status(201).json({ message: 'User created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const payload = { id: user._id };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

    res.json({
      token,
      user: { id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  res.json({ user: req.user });
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(200).json({ message: 'If the email exists we sent a reset link' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 5 * 60 * 1000;
    await user.save();

    const resetUrl = `${process.env.CLIENT_BASE_URL}/reset-password?token=${resetToken}&email=${encodeURIComponent(user.email)}`;

    const html = `<p>Reset password link (valid 5 minutes):</p><a href="${resetUrl}">${resetUrl}</a>`;
    await sendEmail({ to: user.email, subject: 'Password reset', html });

    res.json({ message: 'Reset link sent to email if it exists' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/validate-reset', async (req, res) => {
  try {
    const { token, email } = req.query;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.resetPasswordToken) return res.status(400).json({ valid: false, message: 'Invalid or expired token' });

    const hashedToken = crypto.createHash('sha256').update(String(token)).digest('hex');
    if (hashedToken !== user.resetPasswordToken) return res.status(400).json({ valid: false, message: 'Invalid token' });
    if (user.resetPasswordExpires < Date.now()) return res.status(400).json({ valid: false, message: 'Token expired' });

    return res.json({ valid: true });
  } catch {
    res.status(500).json({ valid: false, message: 'Server error' });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { token, email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.resetPasswordToken) return res.status(400).json({ message: 'Invalid or expired token' });

    const hashedToken = crypto.createHash('sha256').update(String(token)).digest('hex');
    if (hashedToken !== user.resetPasswordToken) return res.status(400).json({ message: 'Invalid token' });
    if (user.resetPasswordExpires < Date.now()) return res.status(400).json({ message: 'Token expired' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.json({ message: 'Password reset successful' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
