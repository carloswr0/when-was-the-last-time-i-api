import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard.ts";
import { ErrorCode } from "../common/constants/error-codes.ts";
import { CurrentUserId } from "../common/decorators/current-user.decorator.ts";
import { ResponseMessage } from "../common/decorators/response-message.decorator.ts";
import { ApiException } from "../common/errors/api.exception.ts";
import { DatabaseGuard } from "../database/database.guard.ts";
import { GroupRoles } from "../groups/group-roles.decorator.ts";
import { CompleteReminderDto } from "./dto/complete-reminder.dto.ts";
import { CreateReminderDto } from "./dto/create-reminder.dto.ts";
import { UpdateReminderDto } from "./dto/update-reminder.dto.ts";
import { ReminderRoles } from "./reminder-roles.decorator.ts";
import { RemindersService } from "./reminders.service.ts";

@Controller("groups/:group_id/reminder")
@UseGuards(AuthGuard, DatabaseGuard)
export class RemindersController {
  constructor(private readonly remindersService: RemindersService) {}

  @Post()
  @GroupRoles("owner", "admin", "member")
  @ResponseMessage("Reminder created successfully")
  async createReminder(
    @Param("group_id") groupId: string,
    @Body() body: CreateReminderDto,
  ) {
    return {
      reminder: await this.remindersService.createReminder(groupId, body),
    };
  }

  @Get()
  @GroupRoles("owner", "admin", "member", "invited")
  @ResponseMessage("Reminders retrieved successfully")
  async getRemindersByGroupId(@Param("group_id") groupId: string) {
    return {
      reminders: await this.remindersService.getRemindersByGroupId(groupId),
    };
  }

  @Post(":reminder_id/complete")
  @HttpCode(200)
  @ReminderRoles("owner", "admin", "member")
  @ResponseMessage("Reminder marked as done successfully")
  async completeReminder(
    @Param("reminder_id") reminderId: string,
    @CurrentUserId() userId: string,
    @Body() { lastUpdateAt }: CompleteReminderDto,
  ) {
    const doneAt = lastUpdateAt == null ? Date.now() : Date.parse(lastUpdateAt);
    return {
      reminder: await this.remindersService.markReminderAsDone(
        reminderId,
        userId,
        doneAt,
      ),
    };
  }

  @Get(":reminder_id")
  @ReminderRoles("owner", "admin", "member", "invited")
  @ResponseMessage("Reminder retrieved successfully")
  async getById(@Param("reminder_id") reminderId: string) {
    return { reminder: await this.remindersService.getReminderById(reminderId) };
  }

  @Patch(":reminder_id")
  @ReminderRoles("owner", "admin", "member")
  @ResponseMessage("Reminder updated successfully")
  async updateReminder(
    @Param("reminder_id") reminderId: string,
    @Body() body: UpdateReminderDto,
  ) {
    // DTO instances have every property, so drop the ones that were not sent
    const update = Object.fromEntries(
      Object.entries(body).filter(([, value]) => value !== undefined),
    );
    if (Object.keys(update).length === 0) {
      throw new ApiException(400, "No valid fields to update", {
        code: ErrorCode.VALIDATION_ERROR,
        field: "body",
      });
    }
    return {
      reminder: await this.remindersService.updateReminder(reminderId, update),
    };
  }

  @Delete(":reminder_id")
  @ReminderRoles("owner", "admin")
  @ResponseMessage("Reminder deleted successfully")
  deleteReminder(@Param("reminder_id") reminderId: string): Promise<void> {
    return this.remindersService.deleteReminder(reminderId);
  }
}
