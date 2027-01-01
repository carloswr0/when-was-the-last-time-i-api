import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard.ts";
import { CurrentUserId } from "../common/decorators/current-user.decorator.ts";
import { ResponseMessage } from "../common/decorators/response-message.decorator.ts";
import { ApiException } from "../common/errors/api.exception.ts";
import { DatabaseGuard } from "../database/database.guard.ts";
import { RemindersService } from "../reminders/reminders.service.ts";

@Controller("user")
@UseGuards(AuthGuard, DatabaseGuard)
export class UsersController {
  constructor(private readonly remindersService: RemindersService) {}

  @Get(":user_id/get-all-reminders")
  @ResponseMessage("success")
  async getAllUserReminders(
    @Param("user_id") userId: string,
    @CurrentUserId() authUserId: string,
  ) {
    if (userId !== authUserId) {
      throw new ApiException(403, "You can only list your own reminders", {
        field: "user_id",
      });
    }
    return {
      reminders: await this.remindersService.getRemindersByUserId(userId),
    };
  }
}
