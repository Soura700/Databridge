import busboy from 'busboy';
import { getGridFSBucket } from './lib/mongodb.js';
import { verifyToken } from './lib/auth.js';

export const config = {
  api: {
    bodyParser: false, // Disallow Next.js/Vercel body parsing to handle it via busboy
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let userId;
  try {
    userId = verifyToken(req);
  } catch (error) {
    return res.status(401).json({ error: error.message });
  }

  let bucket;
  try {
    bucket = await getGridFSBucket();
  } catch (error) {
    console.error('Database connection error:', error);
    return res.status(500).json({ error: 'Database connection failed. Ensure MONGODB_URI is set.' });
  }

  const bb = busboy({ headers: req.headers, limits: { fileSize: 4.5 * 1024 * 1024 } });
  
  let fileProcessed = false;

  bb.on('file', (name, file, info) => {
    const { filename, mimeType } = info;
    
    if (mimeType !== 'application/pdf') {
      file.resume(); // discard the file
      return res.status(400).json({ error: 'Only PDF files are allowed' });
    }

    fileProcessed = true;

    // Create an upload stream to MongoDB GridFS
    const uploadStream = bucket.openUploadStream(filename, {
      contentType: mimeType,
      metadata: { userId }
    });

    file.pipe(uploadStream);

    uploadStream.on('error', (error) => {
      console.error('Error uploading file to GridFS:', error);
      res.status(500).json({ error: 'Failed to upload file to database' });
    });

    uploadStream.on('finish', () => {
      res.status(200).json({ 
        message: 'File uploaded successfully', 
        fileId: uploadStream.id 
      });
    });
  });

  bb.on('error', (err) => {
    console.error('Busboy error:', err);
    res.status(500).json({ error: 'Error parsing form data' });
  });

  bb.on('close', () => {
    if (!fileProcessed) {
      res.status(400).json({ error: 'No file uploaded' });
    }
  });

  req.pipe(bb);
}
