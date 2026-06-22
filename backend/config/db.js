const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer = null;

const connectDB = async () => {
  try {
    let connUri = process.env.MONGO_URI;

    if (!connUri) {
      console.log('No MONGO_URI environment variable found.');
      console.log('Starting local MongoMemoryServer (this might take a few seconds)...');
      
      // Create an in-memory mongodb instance
      mongoServer = await MongoMemoryServer.create();
      connUri = mongoServer.getUri();
      
      console.log(`MongoMemoryServer started successfully!`);
    }

    const conn = await mongoose.connect(connUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Return true if we spun up an in-memory server so the caller knows to seed data
    return !process.env.MONGO_URI;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
    console.log('MongoDB Disconnected');
  } catch (error) {
    console.error(`Error disconnecting from MongoDB: ${error.message}`);
  }
};

module.exports = { connectDB, disconnectDB };
