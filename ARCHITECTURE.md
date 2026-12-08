# ILM Academy — Architecture

Technical architecture for ILM Academy. Companion documents: [PROJECT_PLAN.md](./PROJECT_PLAN.md), [DATABASE_DESIGN.md](./DATABASE_DESIGN.md), [DECISIONS.md](./DECISIONS.md).

---

## 1. System overview

ILM Academy is a **Next.js App Router** monolith: UI, Server Actions, Auth.js, and Prisma live in one deployable application. PostgreSQL and object storage are hosted on **Supabase**. The app deploys to **Vercel**.

```
┌─────────────────────────────────────────────────────────┐
│                     Client (Browser / PWA)              │
│  React Server Components · Client Components · Zustand  │
│  (timer only) · Service Worker (Phase 7)                │
└───────────────────────────┬─────────────────────────────┘
                            │ HTTPS
┌───────────────────────────▼─────────────────────────────┐
│                   Next.js (Vercel)                      │
│  Auth.js  ·  Server Actions  ·  Domain Services         │
│  Zod validation  ·  Prisma Client                       │
└─────────────┬─────────────────────────────┬─────────────┘
              │                             │
              ▼                             ▼
     Supabase PostgreSQL            Supabase Storage
     (app data + Auth.js            (attachments,
      sessions/accounts)             signed URLs)
```

---

## 2. Technology stack

### Frontend

| Technology | Role |
|------------|------|
| Next.js (App Router) | Routing, RSC, layouts, Server Actions |
| TypeScript | Type safety across UI and server |
| Tailwind CSS | Utility styling + design tokens |
| shadcn/ui | Accessible primitive components |
| Lucide React | Icon set |
| Recharts | Analytics charts (Phase 6) |
| FullCalendar | Schedule views + drag-and-drop (Phase 3) |
| TipTap | Rich-text editing (lessons, notes, research) |
| React Hook Form + Zod | Forms and shared validation schemas |
| next-themes | Dark/light theme switching |
| Zustand | Live timer client state only |

### Backend

| Technology | Role |
|------------|------|
| Next.js Server Actions | Mutations and authenticated commands |
| Prisma ORM | Schema, migrations, queries |
| PostgreSQL (Supabase) | Primary datastore |
| Auth.js v5 + Prisma Adapter | Sessions, credentials/magic-link |
| Supabase Storage | File attachments |
| Zod | Server-side validation at action boundaries |

### Delivery

| Technology | Role |
|------------|------|
| Vercel | Hosting, previews, env vars |
| Serwist (or `@ducanh2912/next-pwa`) | PWA service worker (Phase 7) |
| Vitest | Unit tests for domain services |
| Playwright (later) | Critical path E2E when UI stabilises |

---

## 3. Repository structure

```
/
├── PROJECT_PLAN.md
├── ARCHITECTURE.md
├── DATABASE_DESIGN.md
├── UI_UX_SPECIFICATION.md
├── DEVELOPMENT_ROADMAP.md
├── DECISIONS.md
├── app/
│   ├── layout.tsx                 # Root: fonts, theme, providers
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── layout.tsx
│   ├── (app)/
│   │   ├── layout.tsx             # AppShell: sidebar + bottom nav
│   │   ├── page.tsx               # Dashboard
│   │   ├── schedule/
│   │   ├── timer/
│   │   ├── academy/
│   │   │   ├── page.tsx
│   │   │   ├── [subjectId]/
│   │   │   ├── courses/[courseId]/
│   │   │   ├── modules/[moduleId]/
│   │   │   └── lessons/[lessonId]/
│   │   ├── more/page.tsx
│   │   ├── research/
│   │   ├── timeline/
│   │   ├── library/
│   │   ├── revision/
│   │   ├── analytics/
│   │   └── settings/
│   └── api/
│       └── auth/[...nextauth]/route.ts
├── components/
│   ├── ui/                        # shadcn primitives
│   ├── layout/                    # AppShell, Sidebar, BottomNav, Header
│   ├── dashboard/
│   ├── schedule/
│   ├── timer/
│   ├── academy/
│   ├── research/
│   ├── library/
│   ├── revision/
│   ├── analytics/
│   └── shared/                    # EmptyState, ConfirmDialog, etc.
├── lib/
│   ├── auth.ts                    # Auth.js config + helpers
│   ├── db.ts                      # Prisma singleton
│   ├── utils.ts
│   ├── validations/               # Zod schemas by domain
│   ├── services/                  # Pure/domain business logic
│   │   ├── timer.ts
│   │   ├── progress.ts
│   │   ├── schedule.ts
│   │   ├── srs.ts
│   │   ├── xp.ts
│   │   └── search.ts
│   └── storage/                   # Supabase Storage helpers
├── hooks/                         # Client hooks (useTimer, etc.)
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── tests/
│   └── unit/
└── public/
    ├── icons/                     # PWA icons
    └── manifest.webmanifest
```

**Rules:**

- Keep route `page.tsx` files thin; compose feature components  
- Put business rules in `lib/services/*`, not in components  
- Avoid enormous single-file components; split by concern  

---

## 4. Frontend architecture

### Rendering model

- **Server Components by default** for data fetching and layout  
- **Client Components** only for interactivity (timer, calendar DnD, editors, theme toggle)  
- Heavy libraries (**TipTap**, **FullCalendar**, **Recharts**) loaded via `next/dynamic` on the routes that need them  

### Navigation

| Viewport | Pattern |
|----------|---------|
| Mobile (`< md`) | Bottom navigation: Home, Schedule, Timer, Academy, More |
| Desktop (`md+`) | Collapsible sidebar with all primary and secondary modules |

More hub exposes: Research Laboratory, Timeline Explorer, Knowledge Library, Revision Centre, Analytics, Settings.

### State management

| Kind of state | Approach |
|---------------|----------|
| Server/domain data | RSC fetch + Server Actions; revalidate tags/paths |
| UI ephemera (dialogs, tabs) | Local React state |
| Theme | `next-themes` |
| Live timer (tick UI) | Zustand + timestamp recovery from DB/`localStorage` |
| Form draft | React Hook Form |

No global Redux-style store. Prefer URL search params for filters (timeline, library search).

### Design system

CSS variables for colour, radius, and typography. Dark theme default; light theme mirrored. shadcn/ui themed to ILM tokens (charcoal, warm white, gold, emerald). See [UI_UX_SPECIFICATION.md](./UI_UX_SPECIFICATION.md).

---

## 5. Backend architecture

### Request flow

```
UI event
  → Client calls Server Action
    → Auth session check (requireUser)
      → Zod parse input
        → Domain service (pure logic where possible)
          → Prisma / Storage
        ← Result / typed error
      ← Action result
  → UI toast / revalidate / redirect
```

### Server Actions conventions

- One file per domain area: e.g. `app/(app)/academy/actions.ts` or `lib/actions/academy.ts`  
- Always `requireUser()` before mutations or private reads  
- Return discriminated unions `{ ok: true, data } | { ok: false, error }` for predictable UI handling  
- Never trust client-computed durations for analytics; recompute from timestamps server-side  

### Domain services

| Service | Responsibility |
|---------|----------------|
| `timer.ts` | Active duration, pause accounting, single-session invariant |
| `progress.ts` | Lesson/course/subject rollups |
| `schedule.ts` | Recurrence expansion, miss/reschedule rules, planned vs actual |
| `srs.ts` | Next review date from interval ladder + answer quality |
| `xp.ts` | XP awards with anti-abuse rules |
| `search.ts` | Note/source search orchestration |

Services should be unit-testable without Next.js runtime where practical.

### API routes

Prefer Server Actions. Keep Route Handlers limited to:

- Auth.js (`/api/auth/[...nextauth]`)  
- Storage signed-upload helpers if required  
- Future webhooks  

---

## 6. Authentication & authorisation

### Auth.js v5

- **Phase 2 (shipped):** Credentials provider against Prisma `User.passwordHash`; **JWT** sessions (Auth.js Credentials limitation — ADR-016)  
- **Schema ready:** Auth.js `Account` / `Session` / `VerificationToken` tables exist for future OAuth/magic-link + database sessions  
- **Providers:** Credentials first; email magic link optional later

### Authorisation model

- Single-tenant personal app initially; multi-user-safe schema from day one  
- Every domain row includes `userId`  
- All queries filter by `session.user.id`  
- No cross-user access paths  

### Environment

Secrets only via env vars (`AUTH_SECRET`, `DATABASE_URL`, `SUPABASE_*`). Never commit secrets.

---

## 6b. Gamification (Phase 6)

- Append-only `XpLedger`; awards on lesson/activity/quiz/review/research milestones and streak bonuses  
- **No XP** for timer ticks, session start/pause/resume, or merely leaving a session running  
- Completed sessions update study minutes + streak only (`AWARD_XP_ON_SESSION_COMPLETE = false`)  
- Levels derived from cumulative XP; achievements unlock once via `UserAchievement`  

---

## 7. Storage strategy

- **Phase 4 fallback:** local disk under `.data/uploads/` via `lib/storage/local.ts` (gitignored)  
- Metadata still lives in Postgres `Attachment` rows (filename, mime, size, storage path, owner, parent entity)  
- Upload flow (current): auth check → MIME/size validation → write local file → create DB row  
- Target path (later): Supabase Storage buckets with signed upload URLs, same `Attachment` metadata shape  
- Enforce MIME allow-list and max size (images, PDF, plain text/markdown; 8 MB)  
- Soft policy: delete storage object when attachment row is deleted  

---

## 8. Timer architecture

Critical correctness rules:

1. Persist `startedAt`, pause intervals / `pausedMs`, `endedAt`, `status`  
2. **Active duration** = `now - startedAt - pausedMs` (or sum of running segments)  
3. UI countdown/stopwatch is derived from timestamps on each tick  
4. On refresh: read active session from DB; restore Zustand; continue from timestamps  
5. DB unique partial constraint: at most one `ACTIVE` or `PAUSED` session per user  
6. Stopping a session is the only path that writes final analytics duration  

```
States: IDLE → RUNNING ⇄ PAUSED → COMPLETED
                     ↘ CANCELLED (optional)
```

---

## 9. PWA architecture (Phase 7)

- Web app manifest via `app/manifest.ts` (name, icons, theme colour, `standalone`)  
- Service worker via **Serwist configurator mode** (`serwist.config.js` → `serwist build` after `next build`)  
- Precache shell + `/~offline` document fallback; runtime caching via `defaultCache`  
- Offline: read-only messaging only (no queued write sync in MVP)  
- Install prompt UX in Settings (`beforeinstallprompt` + iOS guidance)  
- SW registration disabled in `next dev` (`SerwistProvider disable` in development)

---

## 10. AI extension points (future)

Design hooks without implementing AI:

| Extension | Hook |
|-----------|------|
| Study recommendations | Dashboard service interface `StudyAdvisor` |
| Research assistance | Research project “assistant” panel slot |
| Flashcard generation | Revision service input DTO + `source: AI_GENERATED` flag |
| Summaries | Source/note metadata field `aiSummary` + `verifiedAt` |

All AI outputs must carry:

- `generatedBy: 'ai'`  
- `verificationStatus: 'unverified' | 'verified' | 'rejected'`  

AI must never be the sole authority for citations or authenticity claims.

---

## 11. Security

- Auth on every private Server Action  
- Zod validation; Prisma parameterised queries  
- CSRF protection via Next.js Server Action model  
- Signed storage URLs with short TTL  
- Secure cookies for sessions  
- Rate-limit auth endpoints if exposed publicly  
- Principle of least privilege for Supabase keys (server service role only on server)  

---

## 12. Observability & quality

- Structured error messages to the client (no stack traces in production UI)  
- Unit tests for timer, SRS, progress, schedule, XP  
- Manual responsive and accessibility checks each phase  
- Performance: dynamic imports; avoid loading FullCalendar/TipTap/Recharts globally  

---

## 13. Deployment topology

| Environment | Purpose |
|-------------|---------|
| Local | Docker or hosted Supabase project; `.env.local` |
| Preview | Vercel preview deployments per PR |
| Production | Vercel production + Supabase production project |

Migrations run via Prisma in CI/CD or controlled release steps — never rely on `db push` in production after Phase 2 stabilises.
