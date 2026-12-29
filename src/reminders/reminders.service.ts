import { Injectable } from "@nestjs/common";
import type { UpdateQuery } from "mongoose";
import { ApiException } from "../common/errors/api.exception.ts";
import { documentId } from "../common/utils/document-id.util.ts";
import type { ReminderType } from "../database/models/Reminder.ts";
import { ReminderHistoryRepository } from "../database/repositories/reminder-history.repository.ts";
import { ReminderRepository } from "../database/repositories/reminder.repository.ts";
import { UserRemindersGroupRepository } from "../database/repositories/user-reminders-group.repository.ts";
import type { CreateReminderDto } from "./dto/create-reminder.dto.ts";

@Injectable()
export class RemindersService {
  constructor(
    private readonly reminderRepository: ReminderRepository,
    private readonly reminderHistoryRepository: ReminderHistoryRepository,
    private readonly userRemindersGroupRepository: UserRemindersGroupRepository,
  ) {}

  async createReminder(
    groupId: string,
    reminder: CreateReminderDto,
  ): Promise<ReminderType> {
    const created = await this.reminderRepository.create({
      title: reminder.title,
      type: reminder.type,
      description: reminder.description ?? null,
      icon: reminder.icon ?? null,
      bannerImage: reminder.bannerImage ?? null,
      frequency: reminder.frequency,
      remindersGroup: groupId,
    });
    if (!created) {
      throw new ApiException(500, "Failed to create reminder");
    }
    return created;
  }

  async getRemindersByGroupId(groupId: string): Promise<ReminderType[]> {
    return this.reminderRepository.findByRemindersGroupIds([groupId]);
  }

  /** Reminders from every group the user belongs to, including pending invitations. */
  async getRemindersByUserId(userId: string): Promise<ReminderType[]> {
    const memberships =
      await this.userRemindersGroupRepository.findByUserId(userId);
    const groupIds = memberships
      // Populated, so it is null when the group no longer exists
      .map((membership) => membership.remindersGroup as object | null)
      .filter((group) => group !== null)
      .map(documentId);
    return this.reminderRepository.findByRemindersGroupIds(groupIds);
  }

  async getReminderById(id: string): Promise<ReminderType> {
    const reminder = await this.reminderRepository.findById(id);
    if (!reminder) {
      throw new ApiException(404, "Reminder not found");
    }
    return reminder;
  }

  async updateReminder(
    id: string,
    update: UpdateQuery<ReminderType>,
  ): Promise<ReminderType> {
    const updated = await this.reminderRepository.update(id, update);
    if (!updated) {
      throw new ApiException(404, "Reminder not found");
    }
    return updated;
  }

  async markReminderAsDone(
    id: string,
    lastUpdatedBy: string,
    lastUpdatedAt: number,
  ): Promise<ReminderType> {
    const updated = await this.reminderRepository.markAsDone(
      id,
      lastUpdatedBy,
      lastUpdatedAt,
    );
    await this.reminderHistoryRepository.create({
      reminder: id,
      lastUpdatedBy,
      lastUpdatedAt,
    });
    if (!updated) {
      throw new ApiException(404, "Reminder not found");
    }
    return updated;
  }

  async deleteReminder(id: string): Promise<void> {
    const deleted = await this.reminderRepository.delete(id);
    if (!deleted) {
      throw new ApiException(404, "Reminder not found");
    }
  }
}
