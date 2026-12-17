import dns from "node:dns";
import mongoose from "mongoose";

function applyFastDns() {
  try {
    dns.setDefaultResultOrder("ipv4first");
    dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
  } catch {
    // ignore in restricted environments
  }
}

const cached =
  global._mongooseCache ||
  (global._mongooseCache = {
    conn: null,
    promise: null,
    lastFailedAt: 0,
    lastError: "",
  });

const FAILURE_COOLDOWN_MS = 1500;

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    applyFastDns();
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        family: 4,
        maxPoolSize: 10,
        minPoolSize: 1,
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 15000,
      })
      .then((mongooseInstance) => {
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

// Pre-warm Atlas connection pool at runtime so sign-in and register respond immediately
if (
  typeof window === "undefined" &&
  process.env.NEXT_PHASE !== "phase-production-build" &&
  process.env.MONGODB_URI &&
  !cached.conn &&
  !cached.promise
) {
  connectToDatabase().catch(() => {});
}
