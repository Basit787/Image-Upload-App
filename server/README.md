# Image Gallery API

NestJS 12 backend for the Image Gallery app: authentication (better-auth), image storage on S3 (Floci locally), a 30-day Bin purged by a BullMQ job on Redis, and Postgres via Drizzle ORM.

## Run

From the repo root (see the root README for the full setup):

```bash
docker compose up -d db redis floci   # from the repo root
cd server && pnpm db:migrate && pnpm start:dev
```

The API listens on `PORT` (default `8765`) under `/api`.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm start:dev` | Watch mode |
| `pnpm build` / `pnpm start:prod` | Compile to `dist/` / run it |
| `pnpm lint` | oxlint (type-aware) |
| `pnpm format` | Prettier |
| `pnpm test` / `pnpm test:e2e` | Vitest unit / e2e |
| `pnpm db:generate` | Generate a migration from `src/db/schema.ts` |
| `pnpm db:migrate` | Apply migrations to `DATABASE_URL` |
| `pnpm db:studio` | Drizzle Studio |

## API

Every route except `/api/health` and `/api/auth/*` requires a better-auth session cookie.

| Method | Path | Purpose |
| --- | --- | --- |
| `*` | `/api/auth/*` | better-auth (sign-up, sign-in, sign-out, update-user, change-password, …) |
| `GET` | `/api/health` | Liveness |
| `GET` | `/api/users/getUserDetails` | Current user (avatar as a presigned URL) |
| `POST` | `/api/users/avatar` | Upload profile photo, multipart field `image` (JPG/PNG/WEBP, ≤ 5MB) |
| `DELETE` | `/api/users/avatar` | Remove profile photo |
| `GET` | `/api/users/getAllUsers`, `/api/users/getSingleUser/:id` | User lookup |
| `POST` | `/api/image/uploadImage` | Multipart field `image` (JPG/PNG/WEBP, ≤ 5MB) |
| `GET` | `/api/image/getAllImages` | Gallery, with presigned URLs |
| `GET` | `/api/image/download/:id` | Download as an attachment |
| `DELETE` | `/api/image/deleteImage/:id` | Move to the Bin |
| `GET` | `/api/image/bin` | Bin contents with `purgeAt` |
| `POST` | `/api/image/restore/:id` | Restore from the Bin |
| `POST` | `/api/image/restore` | Restore many: body `{ "ids": [uuid, …] }` (1–200), returns `count` |
| `POST` | `/api/image/bin/delete` | Delete many forever (only images in the Bin): body `{ "ids": [...] }`, returns `count` |
| `DELETE` | `/api/image/bin/:id` | Delete forever |
| `DELETE` | `/api/image/bin` | Empty the Bin |

Images in the Bin are purged once they are older than 30 days by the BullMQ job scheduler `purge-expired` (queue `bin`, cron `BIN_PURGE_CRON`, default hourly). It needs `REDIS_URL`; without it the job module is not loaded.

## Layout

```text
src/                   # the API app
├── main.ts            # bootstrap: CORS, better-auth handler, JSON parser, /api prefix, static client
├── app.module.ts
├── auth/              # better-auth instance, SessionGuard, @CurrentUser()
├── images/            # gallery, bin, download, purge logic
└── users/
libs/                  # shared Nest libraries
├── db/                # @app/db: DbModule, schema (migrations: drizzle.config.ts `out`)
├── queue/             # @app/queue: Redis client, BullMQ root, bin queue + purge job
└── common/            # @app/common: StorageService (S3/Floci), helpers, retention constant
```
