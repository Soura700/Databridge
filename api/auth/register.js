import { connectToDatabase } from '../lib/mongodb.js';
import { User } from '../lib/auth.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    await connectToDatabase();
    
    // In serverless, body might not be parsed if we disabled it globally, 
    // but we only disabled it for upload.js via config. For normal JSON, it parses fine in Next/Vercel.
    // However, since we use Express locally without body-parser yet, let's make sure we handle it.
    // Actually, we should use express.json() in local-server.js
    
    let { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      username,
      password: hashedPassword
    });

    await user.save();

    const token = jwt.sign(
      { userId: user._id }, 
      process.env.JWT_SECRET || 'super_secret_jwt_key_for_development_only', 
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, username: user.username });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
