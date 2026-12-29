import { Global, Module } from "@nestjs/common";
import { DatabaseService } from "./database.service.ts";
import { ReminderHistoryRepository } from "./repositories/reminder-history.repository.ts";
import { ReminderStepHistoryRepository } from "./repositories/reminder-step-history.repository.ts";
import { ReminderStepRepository } from "./repositories/reminder-step.repository.ts";
import { ReminderRepository } from "./repositories/reminder.repository.ts";
import { RemindersGroupRepository } from "./repositories/reminders-group.repository.ts";
import { UserRemindersGroupRepository } from "./repositories/user-reminders-group.repository.ts";
import { UserRepository } from "./repositories/user.repository.ts";

const providers = [
  DatabaseService,
  ReminderHistoryRepository,
  ReminderRepository,
  ReminderStepHistoryRepository,
  ReminderStepRepository,
  RemindersGroupRepository,
  UserRemindersGroupRepository,
  UserRepository,
];

/** Global because the guards used by every feature module depend on it. */
@Global()
@Module({ providers, exports: providers })
export class DatabaseModule {}
