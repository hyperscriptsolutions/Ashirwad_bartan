import mongoose from 'mongoose';

const globalForMongoose = globalThis as unknown as {
  __mongooseConn?: typeof mongoose | null;
  __mongoosePromise?: Promise<typeof mongoose> | null;
};

export async function connectMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured in .env.local');
  }
  if (globalForMongoose.__mongooseConn && mongoose.connection.readyState === 1) {
    return globalForMongoose.__mongooseConn;
  }
  if (!globalForMongoose.__mongoosePromise) {
    mongoose.set('strictQuery', true);
    globalForMongoose.__mongoosePromise = mongoose.connect(uri, {
      autoIndex: true,
      serverSelectionTimeoutMS: 8000,
    });
  }
  try {
    globalForMongoose.__mongooseConn = await globalForMongoose.__mongoosePromise;
    return globalForMongoose.__mongooseConn;
  } catch (err) {
    globalForMongoose.__mongoosePromise = null;
    throw err;
  }
}
