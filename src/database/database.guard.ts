import { Injectable, type CanActivate } from "@nestjs/common";
import { ApiException } from "../common/errors/api.exception.ts";
import { DatabaseService } from "./database.service.ts";

/** Connects to MongoDB if needed, and responds with 503 when it is unreachable. */
@Injectable()
export class DatabaseGuard implements CanActivate {
  constructor(private readonly databaseService: DatabaseService) {}

  async canActivate(): Promise<boolean> {
    try {
      await this.databaseService.connect();
    } catch {
      throw new ApiException(
        503,
        "Database is unavailable, please try again later",
        { field: "database" },
      );
    }
    return true;
  }
}
