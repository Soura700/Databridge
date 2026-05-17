import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.warn('Please define the MONGODB_URI environment variable inside .env');
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    // If MONGODB_URI is undefined, we return null to allow graceful fallback/mocking for dev if needed
    if (!MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined');
    }

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export async function getGridFSBucket() {
  const mongooseInstance = await connectToDatabase();
  const db = mongooseInstance.connection.db;
  return new mongooseInstance.mongo.GridFSBucket(db, {
    bucketName: 'pdfs'
  });
}
