import { Controller, Get, UseGuards } from "@nestjs/common";
import { ResponseMessage } from "../common/decorators/response-message.decorator.ts";
import { ApiException } from "../common/errors/api.exception.ts";
import { DatabaseGuard } from "../database/database.guard.ts";
import { UserRepository } from "../database/repositories/user.repository.ts";

@Controller("health")
export class HealthController {
  constructor(private readonly userRepository: UserRepository) {}

  @Get()
  @ResponseMessage("API is healthy.")
  getApiHealth(): void {}

  @Get("db")
  @UseGuards(DatabaseGuard)
  @ResponseMessage("Database is healthy.")
  async getDbHealth(): Promise<void> {
    try {
      await this.userRepository.getOneUserToCheckDBHealth();
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new ApiException(500, "Database is not healthy.", {
        field: "database",
        detail,
        meta: { error: detail },
      });
    }
  }
}
