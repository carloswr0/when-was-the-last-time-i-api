# When Was the Last Time I: API

REST API for tracking when things were last done. Users belong to groups, groups contain reminders, and completing a reminder records who did it and when. Access within a group depends on role: `owner`, `admin`, `member` or `invited`.

## Stack

- Node.js 22+, ES modules. Node runs the `.ts` files directly, with no local compile step
- TypeScript 6, strict
- Express 5
- MongoDB with Mongoose 9
- JWT auth (`jsonwebtoken`), `bcrypt` for passwords
- Nodemailer with Gmail
- Vercel serverless, bundled with esbuild

## Commands

- `npm install`: install dependencies
- `npm run dev`: start the server and restart on changes
- `npm start`: start the server
- `npx tsc --noEmit`: type-check. Run this after every code change
- `npm run build`: bundle `vercel-entry.ts` to `api/index.js`, which is generated, so don't edit it
- `npm run vercel-dev`: build, then run Vercel locally (needs the Vercel CLI)

No test runner or linter is configured.

The server needs `.env.development.local`, copied from `.env.development.local.sample`, and a reachable MongoDB. If the connection fails, database routes return 503 and the next request retries. Mount `requireDatabase` on any new route that uses the database.

## Code conventions

- **Layers:** router -> middleware -> controller -> service -> repository -> model. Controllers validate input and send responses, services hold business rules, and only repositories query the database. The groups, user and health controllers have no service and call repositories directly.
- **Routes:** protect `:group_id` routes with `verifyRolePermissionAndBelonging([...roles])`.
- **Imports:** include the `.ts` extension, and use `import type` for types.
- **TypeScript syntax:** avoid enums, parameter properties and other syntax that Node cannot strip. Use `as const` objects or arrays instead.
- **File names:** `<name>.<layer>.ts`, such as `auth.service.ts`. Models use PascalCase, such as `Reminder.ts`.
- **Responses:** always use `sendSuccess` or `sendError`. Every response has the shape `{ success, message, data, error, meta }`.
- **Errors:** throw `ServerError` with a status for expected failures. Controllers catch it and convert it with `apiErrorBodyFromServerError`.
- **API types:** changes to `src/types/api-response.types.ts` must be matched in the UI.
- **Models:** call `applyApiSerialization` on each schema so responses use `id` instead of `_id`. Reuse `mongoose.models.<Name>` before creating a model.
- **Environment variables:** read them through `src/config/environment.config.ts`. When adding one, also update `.env.development.local.sample` and the root README.
