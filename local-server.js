import express from 'express';
import { createServer as createViteServer } from 'vite';
import uploadHandler from './api/upload.js';
import filesHandler from './api/files.js';
import downloadHandler from './api/download.js';
import registerHandler from './api/auth/register.js';
import loginHandler from './api/auth/login.js';
import dotenv from 'dotenv';

// Load .env variables
dotenv.config();

async function createServer() {
  const app = express();
  app.use(express.json()); // Need to parse JSON for auth routes

  // Create Vite server in middleware mode
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });

  // Setup API routes to mimic Vercel Serverless functions
  app.post('/api/auth/register', (req, res) => registerHandler(req, res));
  app.post('/api/auth/login', (req, res) => loginHandler(req, res));
  app.post('/api/upload', (req, res) => uploadHandler(req, res));
  app.get('/api/files', (req, res) => filesHandler(req, res));
  app.get('/api/download', (req, res) => downloadHandler(req, res));

  // Use vite's connect instance as middleware
  app.use(vite.middlewares);

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

createServer();
