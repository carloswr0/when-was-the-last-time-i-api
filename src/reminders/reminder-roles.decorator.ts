import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";
import {
  GROUP_ROLES_KEY,
  GroupRolesGuard,
  type GroupRole,
} from "../groups/group-roles.guard.ts";
import { ReminderInGroupGuard } from "./reminder-in-group.guard.ts";

/** `@GroupRoles()` for `:reminder_id` routes: also checks that the reminder belongs to the group. */
export const ReminderRoles = (...roles: GroupRole[]) =>
  applyDecorators(
    SetMetadata(GROUP_ROLES_KEY, roles),
    UseGuards(GroupRolesGuard, ReminderInGroupGuard),
  );
