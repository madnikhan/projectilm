# ILM Academy — Architecture Decision Records

Record of significant technical decisions. Update this file when a decision changes; do not silently diverge in code.

Format: **Status**, **Context**, **Decision**, **Consequences**.

---

## ADR-001: Auth.js v5 instead of Supabase Auth

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

The stack specifies Prisma + PostgreSQL and asked to evaluate Auth.js vs Supabase Auth. The app is personal-use first but schema must remain multi-user-safe. Supabase is already chosen for hosted Postgres and Storage.

### Decision

Use **Auth.js v5** with the **Prisma adapter** and database sessions. Prefer credentials and/or email magic-link for the personal account. Keep **Supabase Auth unused**.

### Rationale

- Sessions and users live in the same Postgres database as domain data  
- Avoids dual identity systems (Supabase Auth user id vs Prisma User id)  
- Portable if hosting moves off Supabase later  
- Sufficient for single-user / few-user personal apps  

### Consequences

- Must implement Auth.js route handlers and session helpers  
- Email magic-link needs a mail provider when enabled  
- Supabase RLS is optional/extra — application-layer `userId` scoping is the primary authz model  

### Alternatives considered

- **Supabase Auth + Prisma:** common, but splits identity between GoTrue and Prisma unless carefully mirrored  
- **Clerk/Auth0:** unnecessary cost and vendor surface for personal use  

---

## ADR-002: Supabase for PostgreSQL and Storage

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Need hosted Postgres and file storage that are cost-effective for a personal lifelong app.

### Decision

- **PostgreSQL:** Supabase-hosted, accessed exclusively via **Prisma** (`DATABASE_URL`)  
- **Files:** **Supabase Storage** with metadata in Prisma `Attachment`  

### Consequences

- Simple free/low tier for personal volume  
- Server uses service role only on the server; never expose it to the client  
- Backups and connection pooling (e.g. PgBouncer URL) must be configured for serverless  

### Alternatives considered

- Neon + S3/R2: excellent, but two vendors  
- Local-only Postgres: poor multi-device story  

---

## ADR-003: Host on Vercel

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Next.js App Router application with Server Actions.

### Decision

Deploy to **Vercel** (preview + production).

### Consequences

- Native Next.js support and preview deployments  
- Need serverless-friendly Prisma client singleton and pooled DB URL  
- Long-running jobs are out of scope for MVP  

---

## ADR-004: Server Actions + domain services (not a separate API server)

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Need a maintainable backend without over-building a separate Nest/Express service for a personal app.

### Decision

- Mutations and commands via **Next.js Server Actions**  
- Shared **Zod** schemas  
- Business logic in **`lib/services/*`** for testability  
- Route Handlers only for Auth.js and exceptional cases (signed uploads)  

### Consequences

- Faster delivery and colocation  
- Clear path to extract services later if needed  
- Clients must handle action result unions consistently  

---

## ADR-005: Minimal client state — Zustand only for live timer

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Risk of overusing global client stores in an RSC-first app.

### Decision

- Default: React Server Components + Server Actions  
- Local React state for UI ephemera  
- **Zustand solely for live timer ticking / controls**, hydrated from DB timestamps  

### Consequences

- Simpler mental model  
- Timer correctness still owned by server timestamps, not Zustand  

---

## ADR-006: Timestamp-based study timer

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

JavaScript interval counters drift and fail across refresh/background tabs. Analytics must be trustworthy for a lifelong learning log.

### Decision

- Persist `startedAt`, `pausedMs` / pause markers, `endedAt`, `status`  
- Compute active duration from timestamps in `lib/services/timer.ts`  
- Enforce **at most one** `RUNNING`/`PAUSED` session per user (DB partial unique index)  
- Recover active session after refresh from DB (+ optional `localStorage` session id cache)  
- Paused duration **never** counts as study time  

### Consequences

- Requires solid unit tests before Phase 3 sign-off  
- UI clock is a projection, not the source of truth  

---

## ADR-007: TipTap for rich text

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Lessons, research notes, and knowledge notes need structured rich text and extensibility (wikilinks later).

### Decision

Use **TipTap**, store document as **JSON**, dynamic-import on editor routes only.

### Consequences

- Bundle weight isolated to editor pages  
- Wikilink extension can be added in Phase 4  
- Need careful sanitisation if ever rendering untrusted HTML (personal app: low risk)  

---

## ADR-008: FullCalendar for scheduling

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Need day/week/month views and drag-and-drop without building a calendar from scratch.

### Decision

Use **FullCalendar** (dynamic import) in Phase 3, backed by `ScheduleActivity`.

### Consequences

- Faster UX delivery  
- Recurrence: start with a **simple rule subset** (daily/weekly) before full RRULE complexity  
- Bundle cost mitigated by route-level import  

---

## ADR-009: Spaced repetition — adaptive interval ladder

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Revision Centre needs SRS without pulling a heavy Anki-compatible stack on day one.

### Decision

Implement a first-party SRS in `lib/services/srs.ts`:

- Base ladder: **1 → 3 → 7 → 14 → 30** days  
- Ratings: Again / Hard / Good / Easy adjust next interval (Again resets toward 1; Easy can extend beyond 30)  
- Persist `dueAt`, `intervalDays`, optional `easeFactor` for later SM-2 alignment  

### Consequences

- Easy to unit test and explain  
- Can upgrade algorithm later without UI rewrite  
- Avoids `anki-sm2` dependency until proven necessary  

---

## ADR-010: XP ledger with anti-abuse rules

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Gamification must not reward leaving the timer running.

### Decision

- Append-only **`XpLedger`**  
- Award XP on: lesson completion, required activities, quiz pass, review completion, research status milestones, streak bonuses  
- **Do not** award XP on timer tick or merely starting a session  
- Optional small XP on **completed** session only if tied to a completed lesson/task policy (document in `xp.ts`; default off until Phase 6 tuning)  

### Consequences

- Auditable progression  
- Requires explicit grant points in domain services  

---

## ADR-011: Attachments via single polymorphic table

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Many parents need files (lessons, research, notes, sources, timeline).

### Decision

Single `Attachment` table with `entityType` + `entityId`, plus application-level ownership checks. Enforce MIME/size limits.

### Consequences

- Less schema noise for MVP  
- Weaker DB-level FK integrity — mitigated by services  
- Revisit join tables if integrity bugs appear  

---

## ADR-012: Historical honesty in data model

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Prophetic and ancient chronology is often approximate or disputed. Invented seed dates would undermine trust.

### Decision

- Timeline events require `DatePrecision`: `EXACT | APPROXIMATE | DISPUTED | UNKNOWN`  
- Allow null dates when unknown  
- Seed **no** invented prophetic chronological dates  
- Sources carry `SourceType` + `VerificationStatus` to separate scripture, evidence, interpretation, and speculation  
- Future AI outputs must be labelled unverified  

### Consequences

- UI must display precision badges prominently  
- Some timeline visualisations must handle undated events  

---

## ADR-013: AI deferred; architecture left open

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

AI is valuable later but must not block MVP correctness or invent citations.

### Decision

- No AI dependency in Phases 1–7 core delivery  
- Reserve extension points (`StudyAdvisor`, `verificationStatus`, `generatedBy`)  
- Hard rule: AI must not invent Quranic/Hadith/historical citations  

### Consequences

- Cleaner MVP  
- Future AI features plug into labelled, verifiable workflows  

---

## ADR-014: PWA in Phase 7 (not Phase 1)

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Installability matters for daily study, but SW caching can complicate early development.

### Decision

Ship responsive web first; add **Serwist** (or equivalent) PWA in **Phase 7**.

### Consequences

- Faster iteration in Phases 1–6  
- Manifest/icons can be prepared earlier without full offline  

---

## ADR-015: Phase-gated delivery

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Eleven modules invite scope explosion.

### Decision

Strict phase gates with explain → implement → test → fix → verify → document → **wait for approval**.

### Consequences

- Slower calendar progress, higher reliability  
- Critical path to daily use: Phases 1 → 2 → 3 before 1 Jan 2027  

---

## ADR-016: JWT sessions with Prisma-backed credentials users

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |
| **Updated** | 2026-12-08 (Phase 2) |

### Context

Phase 1 needed working login without a database. Phase 2 introduced Postgres users with `passwordHash`. Auth.js Credentials provider does not support database sessions.

### Decision

- Store users in **Prisma/Postgres** with bcrypt password hashes  
- Keep Auth.js **JWT session strategy** for Credentials login  
- Revisit database sessions if magic-link/OAuth is added later  

### Consequences

- Durable user records and ownership FKs work  
- Sessions are not revocable server-side without extra tooling  
- Demo seed user remains for local development only  

---

## ADR-017: Disable Next.js Cache Components in Phase 1

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Next.js 16 scaffold enabled `cacheComponents`, which blocked prerender when combined with `next-themes` and Auth.js dynamic access.

### Decision

Disable `cacheComponents` / `partialPrefetching` in `next.config.ts` for Phase 1. Revisit with proper Suspense boundaries later.

### Consequences

- Stable `next build` and classic dynamic rendering  
- Future performance work may re-enable Cache Components deliberately  

---

## ADR-018: Local disk attachment storage for Phase 4

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Phase 4 needs upload/download for research and library entities. Supabase Storage remains the production target (ADR-002 / ADR-011), but credentials are not required to unblock the research workflow locally.

### Decision

Store attachment bytes under `.data/uploads/` with paths recorded on `Attachment.storagePath`. Keep the same ownership checks, MIME allow-list, and size limits so swapping to Supabase later is metadata-compatible.

### Consequences

- Local uploads work without cloud storage setup  
- `.data/` is gitignored and not suitable for multi-instance production  
- Production readiness should migrate to Supabase Storage before Phase 7 go-live  

---

## ADR-019: Serwist configurator mode for PWA

| | |
|--|--|
| **Status** | Accepted |
| **Date** | 2026-12-08 |

### Context

Phase 7 requires an installable PWA. Next.js 16 defaults to Turbopack; classic `withSerwist` webpack wrapping is brittle under Turbopack.

### Decision

Use **Serwist configurator mode**: `serwist.config.js` + post-build `serwist build`, registering `/sw.js` via `SerwistProvider` (disabled in development). Provide `/~offline` document fallback without offline write sync.

### Consequences

- Works with Turbopack builds  
- `npm run build` must include the Serwist step  
- Offline is informational only until a future sync layer  

---

## Decision index

| ID | Title |
|----|-------|
| ADR-001 | Auth.js v5 instead of Supabase Auth |
| ADR-002 | Supabase for PostgreSQL and Storage |
| ADR-003 | Host on Vercel |
| ADR-004 | Server Actions + domain services |
| ADR-005 | Zustand only for live timer |
| ADR-006 | Timestamp-based study timer |
| ADR-007 | TipTap for rich text |
| ADR-008 | FullCalendar for scheduling |
| ADR-009 | Spaced repetition interval ladder |
| ADR-010 | XP ledger anti-abuse |
| ADR-011 | Polymorphic attachments |
| ADR-012 | Historical honesty |
| ADR-013 | AI deferred |
| ADR-014 | PWA in Phase 7 |
| ADR-015 | Phase-gated delivery |
| ADR-016 | Phase 1 JWT sessions (interim) |
| ADR-017 | Disable Cache Components in Phase 1 |
| ADR-018 | Local disk attachment storage for Phase 4 |
| ADR-019 | Serwist configurator mode for PWA |
