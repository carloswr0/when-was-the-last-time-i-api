# When Was the Last Time I — API

REST API for **When Was the Last Time I**, an app for tracking reminders inside shared groups. Users sign up, verify email, and manage **reminders** (with completion history and steps) under **reminder groups** with role-based access (**owner**, **admin**, **member**, **invited**).

## Tech stack

| Layer | Technology |
|--------|------------|
| Runtime | Node.js **22.12+** |
| Language | TypeScript (**strict**, ESM, `.ts` imports, compiled with the Nest CLI) |
| Framework | **NestJS 12** on `@nestjs/platform-express` (Express 5) |
| Validation | **class-validator** and **class-transformer** |
| Database | MongoDB via **Mongoose** |
| Auth | **JWT** (`jsonwebtoken`), password hashing with **bcrypt** |
| Email | **Nodemailer** (registration, password reset, etc.) |
| Deployment | **Vercel** serverless (NestJS preset, set in `vercel.json`) |

## Prerequisites

- **Node.js** 22.12 or newer
- A **MongoDB** instance (connection string)
- For email flows: SMTP-compatible credentials (see environment variables)

## Installation

```bash
git clone https://github.com/carloswr0/when-was-the-last-time-i-api.git
cd when-was-the-last-time-i-api
npm install
```

Copy the environment template and fill in values:

```bash
cp .env.development.local.sample .env.development.local
```

Both `.env.development.local` and `.env` are loaded if present. Values in `.env.development.local` take priority over `.env`, and variables already set in the environment override both.

### Environment variables

Configure these in `.env.development.local` (or in the Vercel project settings for production):

| Variable | Purpose |
|----------|---------|
| `MONGO_DB_CONNECTION_STRING` | MongoDB connection URI |
| `PORT` | HTTP port for local server (defaults to **3000** in code if unset) |
| `JWT_SECRET_KEY` | Secret for signing JWT access tokens |
| `MAIL_EMAIL` | Sender / SMTP user for Nodemailer |
| `MAIL_PASSWORD` | SMTP password or app password |
| `URL_FRONTEND` | Frontend base URL (e.g. links in emails) |
| `URL_BACKEND` | Backend base URL where this API is exposed |

## Local development

Start the API with file watching (restarts on changes):

```bash
npm run dev
```

The server listens on `PORT` from your environment file, or **3000** if `PORT` is not set.

**Plain start** (no watch):

```bash
npm start
```

**Compiled build**:

```bash
npm run build
npm run start:prod
```

**Vercel locally**:

```bash
npm run vercel-dev
```

Requires the [Vercel CLI](https://vercel.com/docs/cli) and a linked project.

### API route overview

- `GET /api/health` — API health check
- `GET /api/health/db` — MongoDB connectivity check
- `POST /api/auth/*` — register, login, verify email, password reset
- `GET|POST|PUT|DELETE /api/groups/*` — groups, invitations, membership
- `GET|POST|PATCH|DELETE /api/groups/:group_id/reminder/*` — reminders scoped to a group
- `GET /api/user/:user_id/get-all-reminders` — aggregated reminders (authenticated)
- `GET /api/test` — authenticated smoke test

All routes under `/api/groups`, `/api/user`, and `/api/test` expect a valid JWT (see `src/auth/auth.guard.ts`).

### Bruno collection

The `bruno/` folder has a [Bruno](https://www.usebruno.com) request for every endpoint. Open the folder as a collection, select the **Local** or **Production** environment and set the secret variables `email` and `password`. **Login** saves the token for the other requests. When you add or change a route, update its request too.

## Deployment (Vercel)

1. Connect this repo to [Vercel](https://vercel.com) and set **Root Directory** if the repo is monorepo-style; for this repo, root is the project root.
2. Set the same environment variables as in `.env.development.local`, with production values, in the Vercel project **Settings → Environment Variables**.
3. Deploy: `vercel.json` sets the framework to NestJS, so Vercel detects `src/main.ts` and sends every request to it. Do not add a catch-all rewrite to `/api`: the app would then see every path as `/api` and return 404. If the project's **Build & Output Settings** override the build command or output directory, clear them.

Ensure `MONGO_DB_CONNECTION_STRING`, `JWT_SECRET_KEY`, and mail/URL variables are set for the deployment environment (Production / Preview).

## Project structure

```
when-was-the-last-time-i-api/
├── src/
│   ├── main.ts                # Entry point, locally and on Vercel
│   ├── app.module.ts          # Root module: feature modules, global pipe, filter, interceptor
│   ├── app.controller.ts      # Authenticated smoke test
│   ├── auth/                  # Register, login, email verification, password reset, JWT guard
│   ├── groups/                # Groups, invitations, membership and role guard
│   ├── reminders/             # Reminders inside a group
│   ├── users/                 # Reminders across a user's groups
│   ├── health/                # API and database health checks
│   ├── database/              # Connection, Mongoose models, repositories
│   ├── mail/                  # Nodemailer service
│   ├── common/                # Shared decorators, errors, filter, interceptor, validation, types
│   └── config/                # Environment variables
├── nest-cli.json
├── vercel.json                # Vercel framework preset
├── package.json
├── tsconfig.json
├── .env.development.local.sample  # Local development environment template
└── dist/                      # Generated by `npm run build` (gitignored)
```

**Flow:** Guards check the token, connect to the database, and check group membership and roles. The validation pipe checks the body, then the controller calls a service, which uses repositories built on Mongoose models. An interceptor wraps the result in the standard response shape, and an exception filter does the same for errors.

## License

MIT — see [LICENSE](LICENSE).

## Author

Carlos Wilthew
