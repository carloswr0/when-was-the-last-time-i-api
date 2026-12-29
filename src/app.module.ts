import { Module } from "@nestjs/common";
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from "@nestjs/core";
import { AppController } from "./app.controller.ts";
import { AuthModule } from "./auth/auth.module.ts";
import { ApiExceptionFilter } from "./common/filters/api-exception.filter.ts";
import { ApiResponseInterceptor } from "./common/interceptors/api-response.interceptor.ts";
import { createApiValidationPipe } from "./common/validation/api-validation.pipe.ts";
import { DatabaseModule } from "./database/database.module.ts";
import { GroupsModule } from "./groups/groups.module.ts";
import { HealthModule } from "./health/health.module.ts";
import { RemindersModule } from "./reminders/reminders.module.ts";
import { UsersModule } from "./users/users.module.ts";

@Module({
  imports: [
    DatabaseModule,
    HealthModule,
    AuthModule,
    GroupsModule,
    RemindersModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: ApiResponseInterceptor },
    { provide: APP_PIPE, useFactory: createApiValidationPipe },
  ],
})
export class AppModule {}
