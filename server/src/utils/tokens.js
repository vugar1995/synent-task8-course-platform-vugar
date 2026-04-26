import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export function signAuthToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, email: user.email },
    process.env.JWT_SECRET || 'development-secret-change-me',
    { expiresIn: '7d' }
  );
}

export function createRandomToken() {
  return crypto.randomBytes(24).toString('hex');
}
