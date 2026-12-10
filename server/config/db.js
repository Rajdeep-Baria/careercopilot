const mongoose = require('mongoose');

let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedPromise) {
    return cachedPromise;
  }

  const uri = process.env.MONGODB_URI;
  const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

  if (isProduction) {
    if (!uri) {
      const err = new Error('FATAL: MONGODB_URI is required in production environment.');
      console.error(err.message);
      if (process.env.VERCEL) throw err;
      process.exit(1);
    }
    if (uri.includes('localhost') || uri.includes('127.0.0.1')) {
      const err = new Error('FATAL: MONGODB_URI cannot point to localhost/127.0.0.1 in production.');
      console.error(err.message);
      if (process.env.VERCEL) throw err;
      process.exit(1);
    }
    if (uri.includes('<password>') || uri.includes('password123') || uri.includes('admin:admin')) {
      const err = new Error('FATAL: Insecure default credentials detected in MONGODB_URI.');
      console.error(err.message);
      if (process.env.VERCEL) throw err;
      process.exit(1);
    }
  }

  const effectiveUri = uri || 'mongodb://127.0.0.1:27017/careercopilot';

  cachedPromise = mongoose
    .connect(effectiveUri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: !isProduction // Avoid build-time index overhead in production
    })
    .then((conn) => {
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn.connection;
    })
    .catch((error) => {
      cachedPromise = null;
      console.error(`MongoDB Connection Error: ${error.message}`);
      if (process.env.VERCEL) throw error;
      process.exit(1);
    });

  return cachedPromise;
};

module.exports = connectDB;
