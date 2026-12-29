import {
  applyDecorators,
  createParamDecorator,
  SetMetadata,
  UseGuards,
  type ExecutionContext,
} from "@nestjs/common";
import type { UserRemindersGroupType } from "../database/models/UserRemindersGroup.ts";
import {
  GROUP_ROLES_KEY,
  GroupRolesGuard,
  type GroupRole,
  type RequestWithMembership,
} from "./group-roles.guard.ts";

/** Restricts a `:group_id` route to members with one of these roles, or to any member if none are given. */
export const GroupRoles = (...roles: GroupRole[]) =>
  applyDecorators(
    SetMetadata(GROUP_ROLES_KEY, roles),
    UseGuards(GroupRolesGuard),
  );

/** The user's membership in the group. Needs `@GroupRoles()`. */
export const Membership = createParamDecorator(
  (_data: unknown, context: ExecutionContext): UserRemindersGroupType =>
    context.switchToHttp().getRequest<RequestWithMembership>().membership,
);
