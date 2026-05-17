import { getGridFSBucket } from './lib/mongodb.js';
import { verifyToken } from './lib/auth.js';
import mongoose from 'mongoose';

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

  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'File ID is required' });
  }

  try {
    const bucket = await getGridFSBucket();
    const objectId = new mongoose.Types.ObjectId(id);

    // Find the file to get its metadata and check ownership
    const files = await bucket.find({ _id: objectId }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ error: 'File not found' });
    }

    const file = files[0];
    if (!file.metadata || file.metadata.userId !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Set headers for download
    res.setHeader('Content-Type', file.contentType || 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
    res.setHeader('Content-Length', file.length);

    // Stream the file to the response
    const downloadStream = bucket.openDownloadStream(objectId);
    
    downloadStream.on('error', (error) => {
      console.error('Download stream error:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Error downloading file' });
      }
    });

    downloadStream.pipe(res);
  } catch (error) {
    console.error('Error in download handler:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Server error' });
    }
  }
}
