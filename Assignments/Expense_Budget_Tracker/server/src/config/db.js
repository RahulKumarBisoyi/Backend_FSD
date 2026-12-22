const mongoose = require("mongoose");

/**
 * Connect to MongoDB using the provided connection URI.
 * @param {string} mongoUri
 */
async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error("MONGO_URI is required to connect to MongoDB.");
  }

  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

module.exports = connectDB;
