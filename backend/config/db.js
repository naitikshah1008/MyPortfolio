import mongoose from "mongoose";

// One shared connection per server instance. On Vercel a warm function
// instance reuses it across requests, so only cold starts pay for connecting.
let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI, {
        // Fail fast so visitors get a clean 503 instead of a hanging request.
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      })
      .then((conn) => {
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        return conn.connection;
      })
      .catch((error) => {
        // Allow the next request to retry instead of caching the failure.
        connectionPromise = null;
        console.error("❌ MongoDB connection error:", error.message);
        throw error;
      });
  }

  return connectionPromise;
};

// Express middleware: make sure the database is reachable before a route runs.
// A database outage then returns 503 for that request only; it never crashes
// the server, so health checks and later requests keep working.
export const ensureDB = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res
      .status(503)
      .set("Retry-After", "10")
      .json({ message: "Service temporarily unavailable. Please try again shortly." });
  }
};

export default connectDB;
