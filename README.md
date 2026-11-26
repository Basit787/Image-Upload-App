# Image Gallery Application

A full-stack web application for uploading and managing images with authentication, a sleek user interface, and a robust backend.

## 🚀 Features

- 🖼️ **Image Upload & Management** – Upload, preview (with zoom) and download your images.
- 🗑️ **Bin** – Deleted images can be restored for 30 days, then a BullMQ job purges them.
- 👤 **User Authentication** – Email/password sign-up, profile photo, name and password management.
- 🌗 **Light & dark themes** – Blue/cyan theme in both modes, switched under Profile → Appearance.
- 🧪 **Local AWS** – S3 runs locally on [Floci](https://github.com/floci-io/floci); no AWS account needed.

---

## 🛠️ Tech Stack

### **Frontend** (`client/`)

- **Framework**: React 19 + Vite + TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui
- **Data fetching**: TanStack Query
- **Routing**: React Router v7

### **Backend** (`server/`)

- **Framework**: NestJS 12 (Express)
- **Database**: PostgreSQL + Drizzle ORM
- **Authentication**: better-auth
- **Storage**: AWS S3 (Floci locally)
- **Jobs**: BullMQ on Redis
- **Validation**: Zod
- **Tests / lint**: Vitest, oxlint, Prettier

Both packages use **pnpm**.

---

## 📂 Folder Structure

```text
Image-Upload-App/
├── client/              # React + Vite SPA
├── server/              # NestJS API (auth, images, bin, Postgres, S3)
├── .dockerignore
├── .env.example         # Every environment variable, documented
├── .gitignore
├── Dockerfile           # Multi-stage: builds client + server into one image
├── Makefile             # Common tasks (run `make` to list them)
├── README.md
└── docker-compose.yml   # Postgres + Redis + Floci (S3) + migrations + app
```

---

## 📋 Prerequisites

- [Node.js](https://nodejs.org/) 24+
- [pnpm](https://pnpm.io/) 12
- [Docker](https://www.docker.com/)

---

## 🚀 Getting Started

### **1. Run everything locally in Docker**

```bash
git clone https://github.com/Basit787/Image-Upload-App.git
cd Image-Upload-App
make up           # creates .env if missing; starts Postgres, Redis, Floci (S3), migrations and the app
make down         # stop everything (data volumes are kept)
```

The app is at http://localhost:3000. `make install` installs both packages with pnpm, and `make clean` removes build output.

### **2. Hot-reload development**

```bash
make install
ln -s ../.env server/.env                          # once, after .env exists
docker compose up -d db redis floci                # infra only
cd server && pnpm db:migrate && pnpm start:dev     # API on :8765
cd client && pnpm dev                              # client on :5173
```

In the Docker image the NestJS server also serves the built client, so the app and API share one origin. If ports 3000, 4566, 5432 or 6379 are taken, set `APP_PORT`, `S3_PORT`, `DB_PORT` or `REDIS_PORT` in `.env`.

To use real AWS S3 instead of Floci, delete `S3_ENDPOINT` and `S3_PUBLIC_ENDPOINT` from `.env` and set your bucket, region and keys.


---

## 🔥 Future plans

Their are some high-temperature ideas which will implement in future:

- **`Swagger Api`** → Creating the api documentation for backend

---
