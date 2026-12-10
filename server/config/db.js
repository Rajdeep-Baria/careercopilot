const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (process.env.NODE_ENV === 'production') {
    if (!uri) {
      console.error('FATAL: MONGODB_URI is required in production environment.');
      process.exit(1);
    }
    if (uri.includes('localhost') || uri.includes('127.0.0.1')) {
      console.error('FATAL: MONGODB_URI cannot point to localhost/127.0.0.1 in production.');
      process.exit(1);
    }
    if (uri.includes('<password>') || uri.includes('password123') || uri.includes('admin:admin')) {
      console.error('FATAL: Insecure default credentials detected in MONGODB_URI.');
      process.exit(1);
    }
  }

  const effectiveUri = uri || 'mongodb://127.0.0.1:27017/careercopilot';

  try {
    const conn = await mongoose.connect(effectiveUri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: process.env.NODE_ENV !== 'production' // Avoid build-time index overhead in production
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
