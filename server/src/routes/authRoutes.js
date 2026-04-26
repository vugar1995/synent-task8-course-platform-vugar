import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { createRandomToken, signAuthToken } from '../utils/tokens.js';
import { sendEmail } from '../utils/email.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const authRouter = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified
  };
}

authRouter.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password are required.' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' });

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) return res.status(409).json({ message: 'Email is already registered.' });

  const verificationToken = createRandomToken();
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash, verificationToken });
  const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email/${verificationToken}`;

  await sendEmail({
    to: user.email,
    subject: 'Verify your RHCSA Course Platform account',
    html: `<p>Hello ${user.name},</p><p>Verify your account here: <a href="${verifyUrl}">${verifyUrl}</a></p>`
  });

  res.status(201).json({ message: 'Registration successful. Verification email sent.', user: sanitizeUser(user) });
}));

authRouter.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() });
  if (!user) return res.status(401).json({ message: 'Invalid email or password.' });

  const validPassword = await bcrypt.compare(password || '', user.passwordHash);
  if (!validPassword) return res.status(401).json({ message: 'Invalid email or password.' });

  const token = signAuthToken(user);
  res.json({ token, user: sanitizeUser(user) });
}));

authRouter.get('/me', requireAuth, asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
}));

authRouter.get('/verify/:token', asyncHandler(async (req, res) => {
  const user = await User.findOne({ verificationToken: req.params.token });
  if (!user) return res.status(404).json({ message: 'Invalid verification token.' });
  user.isVerified = true;
  user.verificationToken = undefined;
  await user.save();
  res.json({ message: 'Email verified successfully.' });
}));

authRouter.post('/forgot-password', asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() });
  if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' });

  user.resetToken = createRandomToken();
  user.resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${user.resetToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Password reset request',
    html: `<p>Hello ${user.name},</p><p>Reset your password here: <a href="${resetUrl}">${resetUrl}</a></p>`
  });

  res.json({ message: 'If that email exists, a reset link has been sent.' });
}));

authRouter.post('/reset-password/:token', asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' });

  const user = await User.findOne({
    resetToken: req.params.token,
    resetTokenExpiresAt: { $gt: new Date() }
  });

  if (!user) return res.status(404).json({ message: 'Invalid or expired reset token.' });

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetToken = undefined;
  user.resetTokenExpiresAt = undefined;
  await user.save();

  res.json({ message: 'Password reset successful. You can login now.' });
}));
