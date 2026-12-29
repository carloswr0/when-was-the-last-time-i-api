import { Injectable } from "@nestjs/common";
import ENVIRONTMENT from "../config/environment.config.ts";
import { ErrorCode } from "../common/constants/error-codes.ts";
import { ApiException } from "../common/errors/api.exception.ts";
import { documentId } from "../common/utils/document-id.util.ts";
import type { RemindersGroupType } from "../database/models/RemindersGroup.ts";
import type { UserRemindersGroupType } from "../database/models/UserRemindersGroup.ts";
import { ReminderHistoryRepository } from "../database/repositories/reminder-history.repository.ts";
import { ReminderStepHistoryRepository } from "../database/repositories/reminder-step-history.repository.ts";
import { ReminderStepRepository } from "../database/repositories/reminder-step.repository.ts";
import { ReminderRepository } from "../database/repositories/reminder.repository.ts";
import { RemindersGroupRepository } from "../database/repositories/reminders-group.repository.ts";
import { UserRemindersGroupRepository } from "../database/repositories/user-reminders-group.repository.ts";
import { UserRepository } from "../database/repositories/user.repository.ts";
import { MailService } from "../mail/mail.service.ts";
import type { SaveGroupDto } from "./dto/save-group.dto.ts";

function groupNotFound(): ApiException {
  return new ApiException(404, "Reminder group was not found", {
    field: "group_id",
  });
}

function groupFields({ title, type, description }: SaveGroupDto) {
  return {
    title,
    type,
    ...(description !== undefined ? { description } : {}),
  };
}

@Injectable()
export class GroupsService {
  constructor(
    private readonly remindersGroupRepository: RemindersGroupRepository,
    private readonly userRemindersGroupRepository: UserRemindersGroupRepository,
    private readonly reminderRepository: ReminderRepository,
    private readonly reminderHistoryRepository: ReminderHistoryRepository,
    private readonly reminderStepRepository: ReminderStepRepository,
    private readonly reminderStepHistoryRepository: ReminderStepHistoryRepository,
    private readonly userRepository: UserRepository,
    private readonly mailService: MailService,
  ) {}

  async createGroup(
    userId: string,
    group: SaveGroupDto,
  ): Promise<RemindersGroupType> {
    const created = await this.remindersGroupRepository.create(
      groupFields(group),
    );
    if (!created) {
      throw new ApiException(500, "Failed to create reminders group");
    }

    await this.userRemindersGroupRepository.create({
      user: userId,
      remindersGroup: documentId(created),
      role: "owner",
    });
    return created;
  }

  async editGroup(
    groupId: string,
    group: SaveGroupDto,
  ): Promise<RemindersGroupType> {
    const updated = await this.remindersGroupRepository.update(
      groupId,
      groupFields(group),
    );
    if (!updated) throw groupNotFound();
    return updated;
  }

  /** Deletes the group with its reminders, their steps and history, and its memberships. */
  async deleteGroup(groupId: string): Promise<void> {
    const group = await this.remindersGroupRepository.findById(groupId);
    if (!group) throw groupNotFound();

    const reminders = await this.reminderRepository.findByRemindersGroupIds([
      groupId,
    ]);
    const reminderIds = reminders.map(documentId);

    await this.reminderStepRepository.deleteManyByReminderIds(reminderIds);
    await this.reminderHistoryRepository.deleteManyByReminderIds(reminderIds);
    await this.reminderStepHistoryRepository.deleteManyByRemindersGroupId(
      groupId,
    );
    await this.reminderRepository.deleteManyByRemindersGroupId(groupId);
    await this.userRemindersGroupRepository.deleteManyByRemindersGroupId(
      groupId,
    );

    const deleted = await this.remindersGroupRepository.delete(groupId);
    if (!deleted) throw groupNotFound();
  }

  async getUserGroups(userId: string): Promise<UserRemindersGroupType[]> {
    return this.userRemindersGroupRepository.findByUserId(userId);
  }

  async getInvitedGroups(userId: string): Promise<UserRemindersGroupType[]> {
    return this.userRemindersGroupRepository.findInvitedByUserId(userId);
  }

  async getGroupDetails(groupId: string) {
    const groupMembers =
      await this.userRemindersGroupRepository.findByRemindersGroupId(groupId);
    const groupDetails = await this.remindersGroupRepository.findById(groupId);
    if (!groupDetails) throw groupNotFound();
    return { groupDetails, groupMembers };
  }

  async inviteToGroup(
    groupId: string,
    inviterId: string,
    email: string,
  ): Promise<UserRemindersGroupType> {
    const group = await this.remindersGroupRepository.findById(groupId);
    if (!group) throw groupNotFound();

    const invitee = await this.userRepository.findByEmail(email);
    if (!invitee) {
      throw new ApiException(404, "This person doesn't use this app", {
        field: "email",
      });
    }

    const inviteeId = documentId(invitee);
    if (inviteeId === inviterId) {
      throw new ApiException(400, "Cannot invite yourself", {
        code: ErrorCode.VALIDATION_ERROR,
        field: "email",
      });
    }

    const { inserted, doc: membership } =
      await this.userRemindersGroupRepository.createMemberIfAbsent({
        userId: inviteeId,
        remindersGroupId: groupId,
        role: "invited",
      });
    if (!inserted) {
      throw new ApiException(
        409,
        "This user is already a member of this group",
        { field: "email" },
      );
    }

    await this.sendInvitationEmail(email, inviterId, group.title);
    return membership;
  }

  async acceptInvitation(
    membership: UserRemindersGroupType,
  ): Promise<UserRemindersGroupType> {
    const updated = await this.userRemindersGroupRepository.update(
      documentId(membership),
      { role: "member" },
    );
    if (!updated) {
      throw new ApiException(404, "Membership was not found", {
        field: "membership",
      });
    }
    return updated;
  }

  private async sendInvitationEmail(
    email: string,
    inviterId: string,
    title: string,
  ): Promise<void> {
    const inviter = await this.userRepository.findById(inviterId);
    const inviterName = inviter?.name?.trim() || "Someone";
    const groupTitle = title?.trim() || "a group";
    const appLink = ENVIRONTMENT.URL_FRONTEND;

    await this.mailService.send({
      to: email,
      subject: `You've been invited to join "${groupTitle}"`,
      html: `
          <p>${inviterName} invited you to join the group <strong>${groupTitle}</strong>.</p>
          ${
            appLink
              ? `<p><a href="${appLink}">Open the app</a> to see your groups.</p>`
              : ""
          }
          <p>If you did not expect this invitation, you can ignore this email.</p>
        `,
    });
  }
}
