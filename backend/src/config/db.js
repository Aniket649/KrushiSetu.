const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
require('dotenv').config();
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoMemoryInstance = null;

/**
 * KrushiSetu MongoDB Connection
 * Connects to local MongoDB, MongoDB Atlas, or embedded MongoMemoryServer
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI || (
    process.env.NODE_ENV === 'production' ? null : 'mongodb://127.0.0.1:27017/krushisetu'
  );

  if (!uri) {
    throw new Error('MONGODB_URI is required in production.');
  }

  // Check if placeholder password remains for Atlas strings
  if (
    uri.includes('<db_password>') ||
    uri.includes('<password>') ||
    uri.includes('YOUR_PASSWORD') ||
    uri.includes('YOUR_ACTUAL_PASSWORD') ||
    uri.includes('YOUR_NEW_PASSWORD')
  ) {
    console.error('❌ [Database Configuration Error] MONGODB_URI contains a placeholder password.');
    console.error('👉 Open backend/.env and provide your actual credentials or use local MongoDB.');
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw new Error('MONGODB_URI contains placeholder password.');
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });

    const isLocal = uri.includes('127.0.0.1') || uri.includes('localhost');
    console.log(`✅ MongoDB Connected (${isLocal ? 'Local Storage' : 'Cloud Atlas'}): ${conn.connection.host}:${conn.connection.port || ''} [Database: ${conn.connection.name}]`);
    return conn;
  } catch (error) {
    console.warn(`⚠️ Primary MongoDB connection failed: ${error.message}`);

    // If local/Atlas fails during development, fallback gracefully to in-memory local MongoDB
    if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test') {
      try {
        console.log('🔄 Launching local embedded in-memory MongoDB store (MongoMemoryServer)...');
        mongoMemoryInstance = await MongoMemoryServer.create();
        const memUri = mongoMemoryInstance.getUri();
        const conn = await mongoose.connect(memUri, { dbName: 'krushisetu' });
        console.log(`✅ Local In-Memory MongoDB Connected: ${memUri} [Database: krushisetu]`);
        return conn;
      } catch (memErr) {
        console.error('❌ Failed to launch embedded in-memory MongoDB:', memErr.message);
      }
    }

    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw error;
  }
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('🔌 MongoDB connection closed.');
  }
  if (mongoMemoryInstance) {
    await mongoMemoryInstance.stop();
    console.log('🛑 Local embedded MongoDB instance stopped.');
  }
};

module.exports = { connectDB, disconnectDB };


