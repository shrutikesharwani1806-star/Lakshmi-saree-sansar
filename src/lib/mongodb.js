import tls from "node:tls";
import mongoose from "mongoose";
import { syncLocalDataToMongo } from "@/lib/localToMongoSync";

const cached =
  global._mongooseCache ||
  (global._mongooseCache = {
    conn: null,
    promise: null,
    initialized: false,
    lastFailedAt: 0,
    lastError: "",
  });

const FAILURE_COOLDOWN_MS = 10000;

function getAtlasTlsContext() {
  return tls.createSecureContext({
    minVersion: "TLSv1.2",
    maxVersion: "TLSv1.2",
  });
}

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        socketTimeoutMS: 10000,
        secureContext: getAtlasTlsContext(),
      })
      .then(async (mongooseInstance) => {
        if (!cached.initialized) {
          const healthCheck = mongoose.connection.collection("_init");
          await healthCheck.insertOne({ initializedAt: new Date() });
          await syncLocalDataToMongo();
          cached.initialized = true;
        }
        cached.lastFailedAt = 0;
        cached.lastError = "";
        return mongooseInstance;
      })
      .catch((err) => {
        cached.promise = null;
        cached.lastFailedAt = Date.now();
        cached.lastError = err?.message || "MongoDB connection failed.";
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export const connectDB = connectToDatabase;

export async function tryConnectDatabase() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return { connected: true, conn: cached.conn, error: "" };
  }
  if (
    cached.lastFailedAt &&
    Date.now() - cached.lastFailedAt < FAILURE_COOLDOWN_MS
  ) {
    return { connected: false, conn: null, error: cached.lastError };
  }
  try {
    const conn = await connectToDatabase();
    return { connected: true, conn, error: "" };
  } catch (err) {
    return {
      connected: false,
      conn: null,
      error: err?.message || "MongoDB connection failed.",
    };
  }
}
