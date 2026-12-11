import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/freewill';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3500,
    });
    console.log(`[FreeWill DB] Connected to MongoDB at ${uri}`);
    return { mode: 'external', uri };
  } catch (err) {
    const allowMemory = process.env.ALLOW_INMEMORY_DB !== 'false' && process.env.NODE_ENV !== 'production';
    if (!allowMemory) {
      console.error('[FreeWill DB] Failed to connect to MongoDB:', err.message);
      throw err;
    }

    console.warn(`[FreeWill DB] Local MongoDB not reachable (${err.message}). Starting embedded MongoDB instance...`);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'freewill' },
    });
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log('[FreeWill DB] Connected to embedded MongoDB (ephemeral dev mode). Set MONGODB_URI for persistent storage.');
    return { mode: 'memory', uri: memUri };
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
