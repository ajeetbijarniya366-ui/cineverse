import mongoose from 'mongoose';

let memoryServer;

export const connectDatabase = async () => {
  let uri = process.env.MONGODB_URI;

  if (!uri && process.env.NODE_ENV !== 'production') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { launchTimeout: Number(process.env.MONGOMS_LAUNCH_TIMEOUT) || 60000 },
    });
    uri = memoryServer.getUri('cineverse');
    console.info('[db] No MONGODB_URI found - started ephemeral in-memory MongoDB for development.');
  }

  if (!uri) throw new Error('MONGODB_URI is required in production.');

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.info('[db] MongoDB connected.');
  return mongoose.connection;
};

export const isMemoryDatabase = () => Boolean(memoryServer);

export const stopDatabase = async () => {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
};