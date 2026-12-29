import { Injectable, Logger } from "@nestjs/common";
import mongoose from "mongoose";
import ENVIRONTMENT from "../config/environment.config.ts";

/** Fail before the serverless function times out, so the API can still respond. */
const SERVER_SELECTION_TIMEOUT_MS = 5_000;

/**
 * Connects when a request needs the database instead of at startup, where
 * Vercel could freeze the function mid-connection. `@nestjs/mongoose` is not
 * used because it starts connecting as soon as the app boots.
 */
@Injectable()
export class DatabaseService {
  private readonly logger = new Logger(DatabaseService.name);
  private pendingConnection: Promise<void> | null = null;

  /**
   * Resolves once MongoDB is connected and rejects if the attempt fails.
   * Concurrent callers share one attempt; calling again after a failure retries.
   */
  async connect(): Promise<void> {
    if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
      return;
    }
    this.pendingConnection ??= this.openConnection().finally(() => {
      this.pendingConnection = null;
    });
    return this.pendingConnection;
  }

  private async openConnection(): Promise<void> {
    try {
      // Close the client left by a dropped connection before opening a new one
      await mongoose.disconnect();
      await mongoose.connect(ENVIRONTMENT.MONGO_DB_CONNECTION_STRING as string, {
        serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
      });
      this.logger.log("Successful connection to MongoDB");
    } catch (error) {
      this.logger.error("Error connecting to MongoDB", error);
      throw error;
    }
  }
}
