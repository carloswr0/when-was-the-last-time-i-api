import type { NextFunction, Request, Response } from "express";
import connectToMongoDB from "../config/mongodb.config.ts";
import { ErrorCode } from "../constants/error-codes.ts";
import { sendError } from "../helpers/response.helper.ts";

/** Connects to MongoDB if needed, and responds with 503 when it is unreachable. */
async function requireDatabase(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await connectToMongoDB();
  } catch {
    const msg = "Database is unavailable, please try again later";
    sendError(res, 503, {
      code: ErrorCode.SERVICE_UNAVAILABLE,
      details: [{ field: "database", message: msg }],
    }, msg);
    return;
  }
  next();
}

export default requireDatabase;
