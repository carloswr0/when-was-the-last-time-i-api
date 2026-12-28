import mongoose from "mongoose";
import ENVIRONTMENT from "./environment.config.ts";

/** Fail before the serverless function times out, so the API can still respond. */
const SERVER_SELECTION_TIMEOUT_MS = 5_000;

let pendingConnection: Promise<void> | null = null;

async function openConnection(): Promise<void> {
  try {
    // Close the client left by a dropped connection before opening a new one
    await mongoose.disconnect();
    await mongoose.connect(ENVIRONTMENT.MONGO_DB_CONNECTION_STRING as string, {
      serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
    });
    console.log("Successful connection to MongoDB");
  } catch (err) {
    console.error("Error connecting to MongoDB: ", err);
    throw err;
  }
}

/**
 * Resolves once MongoDB is connected and rejects if the attempt fails.
 * Concurrent callers share one attempt; calling again after a failure retries.
 */
async function connectToMongoDB(): Promise<void> {
  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
    return;
  }
  pendingConnection ??= openConnection().finally(() => {
    pendingConnection = null;
  });
  return pendingConnection;
}

export default connectToMongoDB;
