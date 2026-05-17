import { getGridFSBucket } from './lib/mongodb.js';
import { verifyToken } from './lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let userId;
  try {
    userId = verifyToken(req);
  } catch (error) {
    return res.status(401).json({ error: error.message });
  }

  try {
    const bucket = await getGridFSBucket();
    const files = await bucket.find({ 'metadata.userId': userId }).sort({ uploadDate: -1 }).toArray();
    
    return res.status(200).json(files);
  } catch (error) {
    console.error('Error fetching files:', error);
    // Return empty array if DB connection fails, so frontend doesn't crash completely
    return res.status(500).json([]);
  }
}
