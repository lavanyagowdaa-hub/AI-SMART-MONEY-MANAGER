const mongoose = require('mongoose');

/**
 * Establishes a connection to MongoDB (MongoDB Atlas or local instance).
 * Exits with a clear message if MONGO_URI is missing or unreachable.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('Error: MONGO_URI is not defined. Copy .env.example to .env and add your MongoDB Atlas URI.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
