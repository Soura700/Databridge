import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

// Define User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Avoid OverwriteModelError in serverless environments
export const User = mongoose.models.User || mongoose.model('User', userSchema);

// Middleware to verify JWT token
export function verifyToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No token provided');
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_for_development_only');
    return decoded.userId;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}
