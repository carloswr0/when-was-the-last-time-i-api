import { Module } from "@nestjs/common";
import { RemindersModule } from "../reminders/reminders.module.ts";
import { UsersController } from "./users.controller.ts";

@Module({ imports: [RemindersModule], controllers: [UsersController] })
export class UsersModule {}
