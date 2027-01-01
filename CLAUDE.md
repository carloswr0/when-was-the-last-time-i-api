# When Was the Last Time I: API

REST API for tracking when things were last done. Users belong to groups, groups contain reminders, and completing a reminder records who did it and when. Access within a group depends on role: `owner`, `admin`, `member` or `invited`.

## Stack

- Node.js 22.12+, ES modules. `nest build` compiles `src/` to `dist/`, because Node cannot run decorators directly
- TypeScript 6, strict
- NestJS 12 on `@nestjs/platform-express` (Express 5)
- `class-validator` and `class-transformer` for request bodies
- MongoDB with Mongoose 9
- JWT auth (`jsonwebtoken`), `bcrypt` for passwords
- Nodemailer with Gmail
- Vercel serverless, using its NestJS preset

## Commands

- `npm install`: install dependencies
- `npm run dev`: compile, start the server and restart on changes
- `npm start`: compile and start the server
- `npx tsc --noEmit`: type-check. Run this after every code change
- `npm run build`: compile to `dist/`, which is generated, so don't edit it
- `npm run start:prod`: run the compiled server
- `npm run vercel-dev`: run Vercel locally (needs the Vercel CLI)

No test runner or linter is configured.

The server needs `.env.development.local`, copied from `.env.development.local.sample`, and a reachable MongoDB. If the connection fails, database routes return 503 and the next request retries. Add `DatabaseGuard` to any new route that uses the database.

## Code conventions

- **Layers:** guard -> validation pipe -> controller -> service -> repository -> model. Controllers map HTTP to service calls, services hold business rules, and only repositories query the database. The health controller has no service and calls a repository directly.
- **Modules:** one folder per feature, such as `src/groups/`. `DatabaseModule` is global and provides every repository. Shared code is in `src/common/`.
- **Guards:** use `@UseGuards(AuthGuard, DatabaseGuard)` on the controller, in that order. Protect `:group_id` routes with `@GroupRoles(...roles)` and `:reminder_id` routes with `@ReminderRoles(...roles)`.
- **Validation:** describe bodies with DTO classes in the feature's `dto/` folder. Fields without a decorator are removed, and only the first error is returned. The auth routes validate in `AuthService` instead.
- **Imports:** include the `.ts` extension, and use `import type` for types. Injected classes and DTOs need a normal import, because Nest reads them at runtime.
- **TypeScript syntax:** avoid enums. Use `as const` objects or arrays instead.
- **File names:** `<name>.<layer>.ts`, such as `auth.service.ts` or `save-group.dto.ts`. Models use PascalCase, such as `Reminder.ts`.
- **Responses:** return the data from the controller and set the message with `@ResponseMessage()`. `ApiResponseInterceptor` wraps it as `{ success, message, data, error, meta }`. Nest answers `POST` with 201, so add `@HttpCode(200)` when nothing is created.
- **Errors:** throw `ApiException(status, message, { code, field })` for expected failures. `ApiExceptionFilter` sends it, and turns anything unexpected into a logged 500.
- **API types:** changes to `src/common/types/api-response.types.ts` must be matched in the UI.
- **Models:** call `applyApiSerialization` on each schema so responses use `id` instead of `_id`. Reuse `mongoose.models.<Name>` before creating a model.
- **Environment variables:** read them through `src/config/environment.config.ts`. When adding one, also update `.env.development.local.sample` and the root README.
