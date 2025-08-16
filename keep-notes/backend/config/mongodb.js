const { MongoClient } = require('mongodb');

let db;
let client;

const connectMongoDB = async () => {
  try {
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    db = client.db('todoapp');
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    throw error;
  }
};

const getDB = () => {
  if (!db) {
    throw new Error('Database not initialized. Call connectMongoDB first.');
  }
  return db;
};

const closeConnection = async () => {
  if (client) {
    await client.close();
  }
};

module.exports = { connectMongoDB, getDB, closeConnection };