import mongoose from 'mongoose';

/**
 * Connect to MongoDB.
 * Always exits the process on failure — silent running without a DB is not acceptable.
 */
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('[DB] MONGODB_URI is not set. Add it to backend/.env and restart.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS:          45000,
    });
    console.log('[DB] Connected →', mongoose.connection.host);
  } catch (err) {
    console.error('[DB] Connection failed:', (err as Error).message);
    console.error('[DB] Check: MONGODB_URI value, Atlas IP whitelist, network access.');
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () =>
    console.warn('[DB] Disconnected from MongoDB'));
  mongoose.connection.on('reconnected', () =>
    console.log('[DB]  Reconnected to MongoDB'));
  mongoose.connection.on('error', (err) =>
    console.error('[DB] Runtime error:', err.message));
}

/** Returns true only when Mongoose is fully connected (readyState 1) */
export function isDBConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
