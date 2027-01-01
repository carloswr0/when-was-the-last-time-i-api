import { Module } from "@nestjs/common";
import { MailModule } from "../mail/mail.module.ts";
import { GroupsController } from "./groups.controller.ts";
import { GroupsService } from "./groups.service.ts";

@Module({
  imports: [MailModule],
  controllers: [GroupsController],
  providers: [GroupsService],
})
export class GroupsModule {}
