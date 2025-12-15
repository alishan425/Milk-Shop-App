// import { MongoClient } from 'mongodb';

// const uri = process.env.MONGODB_URI;
// const options = {};

// let client;
// let clientPromise;

// if (!process.env.MONGODB_URI) {
//   throw new Error('Please add your Mongo URI to .env.local');
// }

// if (process.env.NODE_ENV === 'development') {
//   if (!global._mongoClientPromise) {
//     client = new MongoClient(uri, options);
//     global._mongoClientPromise = client.connect();
//   }
//   clientPromise = global._mongoClientPromise;
// } else {
//   client = new MongoClient(uri, options);
//   clientPromise = client.connect();
// }

// export default clientPromise;



//  below this is new db connection that include both   


// lib/mongodb.ts (ya .js agar TypeScript use nahi kar rahe)
// lib/db.js

import mongoose from 'mongoose';
import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Please define MONGODB_URI in .env.local');
}

// ────────────── 1) Native MongoDB (clientPromise) ──────────────

const clientOptions = {};
let client;
let clientPromise;

if (process.env.NODE_ENV === 'development') {
  if (!global._mongoClientPromise) {
    client = new MongoClient(MONGODB_URI, clientOptions);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(MONGODB_URI, clientOptions);
  clientPromise = client.connect();
}

// ────────────── 2) Mongoose (connectMongoose) ──────────────

let mongooseCache = global.mongoose;

if (!mongooseCache) {
  mongooseCache = global.mongoose = { conn: null, promise: null };
}

async function connectMongoose() {
  if (mongooseCache.conn) return mongooseCache.conn;

  if (!mongooseCache.promise) {
    mongooseCache.promise = mongoose
      .connect(MONGODB_URI, { bufferCommands: false })
      .then((m) => m);
  }

  mongooseCache.conn = await mongooseCache.promise;
  return mongooseCache.conn;
}

// ────────────── 3) Exports ──────────────

export { clientPromise, connectMongoose };
export default clientPromise;
