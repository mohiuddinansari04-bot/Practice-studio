# Installation

## Requirements

- Node.js 22+
- PostgreSQL 16+ or Docker

## Local setup

1. Copy `.env.example` to `backend/.env`. The sample `DATABASE_URL` connects to
   the Compose database `practice_studio` through `localhost`; keep its database
   name in sync with `POSTGRES_DB` in `docker-compose.yml`.
2. From the workspace root, start PostgreSQL with `docker compose up -d postgres`.
   Check startup with `docker compose ps`; if the container is still starting,
   wait and check again. The database port is published on `localhost:5432`.
3. Install dependencies from the workspace root with `npm run install:all`.
4. From `backend`, run `npm run prisma:generate`, then
   `npm run prisma:migrate -- --name init` to create the schema.
5. From the workspace root, run `npm run dev`.

The backend runs on your host, so its database URL must use `localhost`. If the
backend is later run as a Compose service, use `postgres` (the Compose service
name) as the hostname instead. PostgreSQL initializes `POSTGRES_DB` only when
its data volume is first created; changing that setting later does not rename a
database in an existing volume.

### Troubleshooting

- If Compose cannot connect to Docker, start Docker Desktop and wait for its
  engine to become ready, then retry `docker compose up -d postgres`.
- If port `5432` is already in use, stop the other PostgreSQL service or change
  the published host port and the host-side `DATABASE_URL` to match.
- If Prisma reports that it cannot reach the database, check that the container
  is running with `docker compose ps` and that `DATABASE_URL` in `backend/.env`
  uses `localhost:5432/practice_studio` for this host-run setup.
