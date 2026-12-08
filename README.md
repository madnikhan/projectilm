# PROJECT ILM

**Learn. Research. Discover.**

Personal lifelong learning, time-management, and academic research platform (**PROJECT ILM**).

Create an account at `/register` to get your own dashboard with a private curriculum clone. Existing accounts sign in at `/login`.

Programme start: **1 January 2027** · Default timezone: **Europe/London**

## Status

**Phases 0–7 complete** — foundation through PWA & production readiness.

## Planning docs

| Document | Purpose |
|----------|---------|
| [PROJECT_PLAN.md](./PROJECT_PLAN.md) | Product vision and modules |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Technical architecture |
| [DATABASE_DESIGN.md](./DATABASE_DESIGN.md) | Prisma schema contract |
| [UI_UX_SPECIFICATION.md](./UI_UX_SPECIFICATION.md) | Screens and design tokens |
| [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) | Phased tasks and AC |
| [DECISIONS.md](./DECISIONS.md) | Architecture decision records |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Production deploy checklist |

## Stack

- Next.js App Router · TypeScript · Tailwind CSS v4 · shadcn/ui · Lucide · TipTap
- Auth.js v5 (credentials + JWT) · Prisma · PostgreSQL
- FullCalendar · Recharts · Serwist PWA
- Custom theme provider (dark default + light)

## Quick start

```bash
# Start local Postgres (example)
docker start ilm-academy-postgres || docker run -d --name ilm-academy-postgres \
  -e POSTGRES_USER=ilm -e POSTGRES_PASSWORD=ilm_dev_password \
  -e POSTGRES_DB=ilm_academy -p 5436:5432 postgres:16-alpine

cp .env.example .env.local
# Set AUTH_SECRET and DATABASE_URL (see .env.example)

npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo login

| Field | Default |
|-------|---------|
| Email | `learner@ilmacademy.local` |
| Password | `ilm-academy-2027` |
| Name | `John` |

Override via `DEMO_USER_*` before seeding.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run dev:pwa` | Dev + Serwist watch (service worker) |
| `npm run build` | `next build` + `serwist build` |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run db:migrate` | Prisma migrate (dev) |
| `npm run db:deploy` | Prisma migrate deploy (prod) |
| `npm run db:seed` | Idempotent curriculum seed (A–H + research + sources + 2027 roadmap) |
| `npm run db:studio` | Prisma Studio |

## Curriculum seed

`npm run db:seed` (or `npx prisma db seed`) is **idempotent** and safe to re-run:

- Demo user + departments **A–H** with system courses/modules/lessons (`isSystem: true`)
- Surah Studies: **22** named Surah courses + **Remaining Surahs (expandable)** catalogue
- Prophets course (25 modules) + enriched `ProphetProfile` shells (no invented dates)
- **18** Research Laboratory starters (no conclusions)
- Verified **Source** catalog + Knowledge Library notes under `Programme/2027` (Q1–Q4)
- Never writes `LessonProgress` — user completion survives re-seed

Modular layout: `prisma/seed.ts` orchestrator + `prisma/seed/*.ts`. Lesson outlines are TipTap JSON with honesty notes where detail still requires learner research. Do not invent Quran/Hadith citations or contested chronologies.

## Phase notes

- All primary modules are live: Academy, Schedule, Timer, Research, Library, Timeline, Revision, Analytics.
- Curriculum metadata (difficulty, duration, Curriculum badge) shows on Academy list/detail pages.
- PWA: installable manifest + Serwist shell caching; Settings → install / backup export.
- Production steps: [DEPLOYMENT.md](./DEPLOYMENT.md).
