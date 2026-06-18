# ProspectOS

ProspectOS is a self-hosted prospecting operating system for running a local AI automation business. It is built for a solo operator managing 100-1000 local business prospects.

## Stack

- Next.js App Router
- TypeScript
- TailwindCSS
- Prisma
- SQLite, with a schema that can migrate to Postgres later
- Docker and Docker Compose

## Local Development

```bash
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Open `http://localhost:3000`.

## Production With Docker

```bash
cp .env.example .env
docker compose up -d --build
```

The app listens on port `3000`. Put Caddy in front of it with a reverse proxy:

```caddyfile
prospectos.example.com {
  reverse_proxy prospectos:3000
}
```

If Caddy runs outside this Compose project, reverse proxy to `127.0.0.1:3000` instead.

## Database

SQLite data is stored in the `prospectos-data` Docker volume at `/app/prisma/data/prospectos.db`.

Useful commands:

```bash
npm run prisma:migrate
npm run db:seed
npm run db:reset
```

## Discovery Architecture

Version 1 uses a mock discovery service in `lib/discovery.ts`. The API route at `app/api/discovery/route.ts` is structured so Google Places can replace the mock provider without changing the Discovery page or import pipeline.
# ProspectOS
