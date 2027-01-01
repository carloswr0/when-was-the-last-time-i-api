import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard.ts";
import { CurrentUserId } from "../common/decorators/current-user.decorator.ts";
import { ResponseMessage } from "../common/decorators/response-message.decorator.ts";
import { DatabaseGuard } from "../database/database.guard.ts";
import type { UserRemindersGroupType } from "../database/models/UserRemindersGroup.ts";
import { InviteToGroupDto } from "./dto/invite-to-group.dto.ts";
import { SaveGroupDto } from "./dto/save-group.dto.ts";
import { GroupRoles, Membership } from "./group-roles.decorator.ts";
import { GroupsService } from "./groups.service.ts";

@Controller("groups")
@UseGuards(AuthGuard, DatabaseGuard)
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Post()
  @ResponseMessage("success")
  createGroup(@CurrentUserId() userId: string, @Body() body: SaveGroupDto) {
    return this.groupsService.createGroup(userId, body);
  }

  // Fixed paths must come before `:group_id`
  @Get("get-user-groups")
  @ResponseMessage("success")
  getUserGroups(@CurrentUserId() userId: string) {
    return this.groupsService.getUserGroups(userId);
  }

  @Get("invited")
  @ResponseMessage("success")
  getInvitedGroups(@CurrentUserId() userId: string) {
    return this.groupsService.getInvitedGroups(userId);
  }

  @Get(":group_id")
  @GroupRoles()
  @ResponseMessage("success")
  getGroupDetails(@Param("group_id") groupId: string) {
    return this.groupsService.getGroupDetails(groupId);
  }

  @Put(":group_id")
  @GroupRoles("owner", "admin")
  @ResponseMessage("success")
  editGroup(@Param("group_id") groupId: string, @Body() body: SaveGroupDto) {
    return this.groupsService.editGroup(groupId, body);
  }

  @Delete(":group_id")
  @GroupRoles("owner")
  @ResponseMessage("Group deleted successfully")
  deleteGroup(@Param("group_id") groupId: string): Promise<void> {
    return this.groupsService.deleteGroup(groupId);
  }

  @Post(":group_id/invite")
  @GroupRoles("owner", "admin")
  @ResponseMessage("Invitation sent")
  inviteToGroup(
    @Param("group_id") groupId: string,
    @CurrentUserId() inviterId: string,
    @Body() body: InviteToGroupDto,
  ) {
    return this.groupsService.inviteToGroup(groupId, inviterId, body.email);
  }

  @Post(":group_id/accept-invitation")
  @HttpCode(200)
  @GroupRoles("invited")
  @ResponseMessage("Invitation accepted")
  acceptInvitation(@Membership() membership: UserRemindersGroupType) {
    return this.groupsService.acceptInvitation(membership);
  }
}
