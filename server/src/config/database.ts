import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;
let pending: Promise<typeof mongoose> | null = null;

/** Connects once and shares the connection (and an in-flight attempt) across calls. */
export async function connectDatabase(): Promise<typeof mongoose> {
  if (isConnected) {
    return mongoose;
  }
  pending ??= openConnection().finally(() => {
    pending = null;
  });
  return pending;
}

async function openConnection(): Promise<typeof mongoose> {
  try {
    const connection = await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 10000,
      autoIndex: env.nodeEnv !== 'production',
      maxPoolSize: env.nodeEnv === 'production' ? 5 : 10,
    });

    isConnected = true;
    console.log(`[Database] Connected successfully to MongoDB: ${connection.connection.name}`);
    return connection;
  } catch (error) {
    console.error('[Database] Connection failed:', error instanceof Error ? error.message : error);
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (!isConnected) {
    return;
  }

  await mongoose.disconnect();
  isConnected = false;
  console.log('[Database] Disconnected from MongoDB');
}

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  console.warn('[Database] Lost connection to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('[Database] Connection error:', err);
});
