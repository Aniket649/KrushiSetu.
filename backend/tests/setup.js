const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer = null;
let usingLocalDb = false;

const connectTestDB = async () => {
  if (mongoose.connection.readyState !== 0) return;

  // Try local MongoDB first for instantaneous testing without downloading binaries
  try {
    const localUri = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/krushisetu_test';
    await mongoose.connect(localUri, { serverSelectionTimeoutMS: 1500 });
    usingLocalDb = true;
    return;
  } catch (err) {
    // Local MongoDB not available, fallback to MongoMemoryServer
  }

  if (!mongoServer) {
    mongoServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'jest_test_krushisetu',
      },
    });
  }
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
};

const closeTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
  usingLocalDb = false;
};

const clearTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  }
};

module.exports = { connectTestDB, closeTestDB, clearTestDB };
