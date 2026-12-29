import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import { isValidObjectId } from "mongoose";
import { ErrorCode } from "../common/constants/error-codes.ts";
import { ApiException } from "../common/errors/api.exception.ts";
import type { RequestWithMembership } from "../groups/group-roles.guard.ts";
import { RemindersService } from "./reminders.service.ts";

/**
 * Checks that the reminder in the URL belongs to the group in the URL.
 * Must run after `GroupRolesGuard`, which sets `req.membership`.
 */
@Injectable()
export class ReminderInGroupGuard implements CanActivate {
  constructor(private readonly remindersService: RemindersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<RequestWithMembership>();
    const { reminder_id } = req.params as unknown as { reminder_id: string };

    if (!isValidObjectId(reminder_id)) {
      throw new ApiException(400, "Invalid reminder ID format", {
        code: ErrorCode.VALIDATION_ERROR,
        field: "reminder_id",
      });
    }

    const reminder = await this.remindersService.getReminderById(reminder_id);
    if (
      String(reminder.remindersGroup) !== String(req.membership.remindersGroup)
    ) {
      // Same response as a missing reminder, so other groups' IDs are not revealed
      throw new ApiException(404, "Reminder not found");
    }
    return true;
  }
}
