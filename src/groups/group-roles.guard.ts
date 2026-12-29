import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import { ApiException } from "../common/errors/api.exception.ts";
import { getAuthUserId } from "../common/utils/auth-user.util.ts";
import type { UserRemindersGroupType } from "../database/models/UserRemindersGroup.ts";
import { UserRemindersGroupRepository } from "../database/repositories/user-reminders-group.repository.ts";

export const GROUP_ROLES_KEY = "groupRoles";

export type GroupRole = "owner" | "admin" | "member" | "invited";

/** Request after `GroupRolesGuard` has loaded the user's membership. */
export type RequestWithMembership = Request<{ group_id: string }> & {
  membership: UserRemindersGroupType;
};

/**
 * Checks that the user belongs to the group in the URL with one of the allowed
 * roles, and sets `req.membership`. Apply it with `@GroupRoles()`.
 */
@Injectable()
export class GroupRolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly userRemindersGroupRepository: UserRemindersGroupRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const allowedRoles =
      this.reflector.get<readonly string[] | undefined>(
        GROUP_ROLES_KEY,
        context.getHandler(),
      ) ?? [];
    const req = context.switchToHttp().getRequest<RequestWithMembership>();

    const userId = getAuthUserId(req as unknown as Request);
    if (!userId) {
      throw new ApiException(401, "Unauthorized: user not authenticated");
    }

    const membership =
      await this.userRemindersGroupRepository.findByUserAndRemindersGroupId(
        userId,
        req.params.group_id,
      );
    if (!membership) {
      throw new ApiException(
        403,
        "User does not belong to this group or does not have permissions",
      );
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(membership.role)) {
      throw new ApiException(403, "You dont have permission to do that");
    }

    req.membership = membership;
    return true;
  }
}
