# ILM Academy — Development Roadmap

Phased delivery plan with objectives, affected areas, dependencies, acceptance criteria, and testing requirements.

**Gate rule:** Finish a phase, verify acceptance criteria, update docs, obtain approval, then start the next phase.

---

## Phase 0 — Planning (current deliverable)

### Objective

Establish the technical reference set before any application code.

### Tasks

| ID | Task | Output |
|----|------|--------|
| 0.1 | Project plan | `PROJECT_PLAN.md` |
| 0.2 | Architecture | `ARCHITECTURE.md` |
| 0.3 | Database design | `DATABASE_DESIGN.md` |
| 0.4 | UI/UX specification | `UI_UX_SPECIFICATION.md` |
| 0.5 | Roadmap | `DEVELOPMENT_ROADMAP.md` |
| 0.6 | Decisions | `DECISIONS.md` |

### Acceptance criteria

- All six documents exist at project root  
- Auth, hosting, storage, and timer approach are decided  
- No application implementation started  

### Testing

- Editorial review for consistency across documents  

---

## Phase 1 — Foundation & UI

### Objective

Bootable Next.js app with design system, responsive shell, authentication, and dashboard UI.

### Dependencies

- Phase 0 complete  
- Supabase project + `DATABASE_URL` (can be deferred until Auth/Prisma wired; Auth.js needs DB for Prisma adapter)  

### Tasks

| ID | Objective | Likely files | Implementation notes |
|----|-----------|--------------|----------------------|
| 1.1 | Scaffold Next.js + TS + Tailwind | `package.json`, `app/`, `tsconfig` | App Router; ESLint |
| 1.2 | Add shadcn/ui + Lucide | `components/ui/*` | Init shadcn; base components |
| 1.3 | Design tokens + themes | `app/globals.css`, theme provider | Dark default + light; gold/emerald tokens |
| 1.4 | AppShell navigation | `components/layout/*`, `app/(app)/layout.tsx` | Bottom nav + collapsible sidebar |
| 1.5 | More hub | `app/(app)/more/page.tsx` | Links to secondary routes |
| 1.6 | Placeholder routes | `schedule`, `timer`, `academy`, `research`, etc. | Honest “coming in Phase X” empty states |
| 1.7 | Auth.js + login UI | `lib/auth.ts`, `app/(auth)/login`, API route | Prisma adapter; protect `(app)` |
| 1.8 | Dashboard UI | `components/dashboard/*`, `app/(app)/page.tsx` | Match primary mock layout; empty-safe |
| 1.9 | Settings shell | `app/(app)/settings/page.tsx` | Theme + profile fields UI (persist in 1.7/2.x) |

### Acceptance criteria

- [x] App runs locally  
- [x] User can log in / log out  
- [x] Unauthenticated users cannot access `(app)` routes  
- [x] Mobile bottom nav and desktop sidebar work  
- [x] Dark/light theme toggle works  
- [x] Dashboard matches agreed layout structure (greeting, progress, schedule, CTA, stats, research, nav)  
- [x] No fake functional buttons that claim to save data without persistence (disable or link to future phases honestly)  

### Testing

- Manual: mobile width / desktop width navigation  
- Manual: auth happy path and protected route redirect  
- Smoke: `next build` succeeds  

### Phase 1 completion notes (2026-12-08)

- Next.js 16 + Tailwind v4 + shadcn (base-nova) scaffolded  
- Auth.js credentials + **JWT** sessions with env demo user (Prisma adapter deferred to Phase 2)  
- `cacheComponents` disabled for Auth.js / next-themes compatibility  
- Verified: unauthenticated `/` → `/login`; credentials login; dashboard payload includes greeting, Daily Progress, Today's Schedule, Quick Actions  

---

## Phase 2 — Database & Learning Academy

### Objective

Prisma schema, migrations, and full CRUD + progress for Subject → Course → Module → Lesson → Activities.

### Dependencies

- Phase 1 auth + DB connectivity  

### Tasks

| ID | Objective | Likely files | Notes |
|----|-----------|--------------|-------|
| 2.1 | Implement Prisma schema | `prisma/schema.prisma` | Per `DATABASE_DESIGN.md` |
| 2.2 | Migrations | `prisma/migrations/` | Named migration; no silent `db push` in prod |
| 2.3 | Seed department shells | `prisma/seed.ts` | A–H subjects; no invented prophetic dates |
| 2.4 | Domain validations | `lib/validations/academy.ts` | Zod |
| 2.5 | Academy services/actions | `lib/services/progress.ts`, academy actions | Ownership checks |
| 2.6 | Academy UI CRUD | `app/(app)/academy/**`, components | Hierarchy navigation |
| 2.7 | Lesson viewer/editor | TipTap lesson content | Dynamic import TipTap |
| 2.8 | Lesson progress | Mark complete; rollups | Unit-test progress helpers |
| 2.9 | Prophet profiles | Model + UI subset | Reference fields only |

### Acceptance criteria

- [x] Migrations apply cleanly on fresh DB  
- [x] User can create/edit/delete/reorder subjects→lessons  
- [x] Progress status persists and displays  
- [x] Seed creates department shells only  
- [x] All queries scoped to `userId`  

### Testing

- Unit: progress rollup calculations  
- Manual: full CRUD path on mobile and desktop  
- Verify cascade delete behaviour on course delete  

### Phase 2 completion notes (2026-12-08)

- Prisma schema + migrations applied (full forward-looking schema; Academy UI wired)  
- Local Postgres via Docker (`ilm-academy-postgres` on `5436`)  
- Seed: departments A–H, Arabic Alphabet course shell, 25 prophet profiles (no dates), achievements  
- Auth: Prisma-backed users with password hashes; JWT sessions retained (Auth.js Credentials limitation)  
- TipTap lesson editor + lesson progress statuses  
- Verified: `npm test`, `npm run build`, seeded Academy page renders departments  

---

## Phase 3 — Schedule & Study Timer

### Objective

Functional calendar scheduling and timestamp-accurate study timer with session recovery.

### Dependencies

- Phase 2 subjects/lessons for association pickers  

### Tasks

| ID | Objective | Likely files | Notes |
|----|-----------|--------------|-------|
| 3.1 | Schedule schema usage | ScheduleActivity, DailyTask | Recurrence rule support (start simple) |
| 3.2 | FullCalendar integration | `components/schedule/*` | Dynamic import; day/week/month |
| 3.3 | Activity CRUD + DnD | Server actions | Status machine |
| 3.4 | Goals/preferences wiring | Settings + StudyGoals | 180 min / 18h defaults |
| 3.5 | Timer service | `lib/services/timer.ts` | Timestamp math; pause accounting |
| 3.6 | Timer UI + Zustand | `components/timer/*`, hooks | Modes: stopwatch, 25/5, 50/10, custom |
| 3.7 | Session persistence | StudySession constraints | Single active session; recovery |
| 3.8 | Link sessions to schedule/lessons | FKs | Planned vs actual updates |
| 3.9 | Dashboard live data | Replace empty widgets | Today timetable + studied minutes |

### Acceptance criteria

- [x] Create/edit/delete/reschedule activities  
- [x] Recurring activities generate or display correctly for the chosen simple rule set  
- [x] Timer start/pause/resume/stop/reset work  
- [x] Refresh mid-session restores correct remaining/elapsed time  
- [x] Paused time excluded from study duration  
- [x] Cannot start a second concurrent active session  
- [x] Dashboard reflects today’s plan and actual study  

### Testing

- **Unit (required):** timer active duration; pause; complete; recovery from timestamps  
- **Unit:** miss/reschedule status transitions  
- Manual: DnD on desktop; day view on mobile  
- Manual: kill tab mid-session and restore  

### Phase 3 completion notes (2026-12-08)

- FullCalendar v6 (day/week/month/list) with drag-reschedule  
- Simple recurrence: DAILY / WEEKLY + days-of-week expansion  
- Timer modes: Stopwatch, Pomodoro 25/5, Deep Work 50/10, Custom  
- Timestamp-based active duration; pause accounting; single active session DB index  
- Stopping a session updates linked schedule `actualMinutes` and lesson progress minutes  
- Settings study preferences persist to `StudyGoals` / `UserPreferences`  
- Dashboard uses live studied minutes + today’s schedule  
- Verified: 17 unit tests pass; `npm run build` succeeds  

---

## Phase 4 — Research & Knowledge Management

### Objective

Research Laboratory, sources, Knowledge Library, attachments, search, internal links.

### Dependencies

- Phase 2 for subject links; Storage credentials  

### Tasks

| ID | Objective | Likely files | Notes |
|----|-----------|--------------|-------|
| 4.1 | Research project CRUD + workflow | research routes/actions | Status enum workflow |
| 4.2 | Sources + verification | Source forms | Types + verification status |
| 4.3 | Findings / notes / bibliography | TipTap sections | |
| 4.4 | Knowledge notes + folders/tags | library routes | |
| 4.5 | Internal links + backlinks | NoteConnection | `[[wikilinks]]` parse |
| 4.6 | Attachments | `lib/storage/*` | Supabase signed uploads |
| 4.7 | Search | `lib/services/search.ts` | Start with ILIKE; tsvector later |
| 4.8 | Optional graph view | library graph | Secondary Obsidian ref |

### Acceptance criteria

- [x] Full research project lifecycle persists  
- [x] Sources distinguishable by type and verification  
- [x] Notes support rich text, tags, backlinks  
- [x] File upload/download works for allowed MIME types  
- [x] Search returns owned notes/sources  

### Testing

- Manual: research workflow end-to-end  
- Manual: upload size/MIME rejection  
- Unit: wikilink parse → connection creation; search snippet helpers  

### Phase 4 completion notes (2026-12-08)

- Research Laboratory: project CRUD, status workflow, questions, findings, project notes, sources/bibliography  
- Knowledge Library: TipTap notes, folders/tags, `[[wikilinks]]` → `NoteConnection`, backlinks, SVG graph  
- Attachments: local `.data/uploads` fallback (ADR-018), download via `/api/attachments/[id]`  
- Workspace search across notes, sources, research projects/notes (ILIKE + TipTap text extract)  
- Dashboard active-research card wired to live project data  

---

## Phase 5 — Timeline & Revision Centre

### Objective

Timeline Explorer with honest dating; flashcards; SRS; quizzes.

### Dependencies

- Phase 4 helpful for research links; Phase 2 for lesson-linked cards  

### Tasks

| ID | Objective | Likely files | Notes |
|----|-----------|--------------|-------|
| 5.1 | TimelineEvent CRUD | timeline routes | DatePrecision required |
| 5.2 | Filters | category, period, civilisation | |
| 5.3 | Timeline visualisation | mobile list + desktop view | |
| 5.4 | Flashcards + decks | revision module | |
| 5.5 | SRS service | `lib/services/srs.ts` | 1/3/7/14/30 ladder + ratings |
| 5.6 | Review UI | Again/Hard/Good/Easy | |
| 5.7 | Quizzes + attempts | Quiz models/UI | |
| 5.8 | Dashboard revision reminders | due count widget | |

### Acceptance criteria

- [x] Events can be exact/approximate/disputed/unknown  
- [x] Filters work  
- [x] Review queue schedules next `dueAt` correctly  
- [x] Quiz attempt scores persist  
- [x] No seed data invents contested prophetic dates  

### Testing

- **Unit (required):** SRS interval transitions per rating  
- Manual: review session of 10+ cards  
- Manual: timeline unknown-date display  

### Phase 5 completion notes (2026-12-08)

- Timeline Explorer: CRUD, precision badges, category/period/civilisation/search filters, dated + undated board  
- Revision Centre: flashcards/decks, review UI (Again/Hard/Good/Easy), SRS ladder service + unit tests  
- Quizzes with JSON questions and persisted attempt scores  
- Dashboard due-card reminders wired  

---

## Phase 6 — Analytics & Gamification

### Objective

Analytics dashboards, reports, XP ledger, levels, achievements, streaks.

### Dependencies

- Phases 2–5 data producing events  

### Tasks

| ID | Objective | Likely files | Notes |
|----|-----------|--------------|-------|
| 6.1 | Analytics aggregations | services + SQL/Prisma groupBy | Daily/weekly/monthly/lifetime |
| 6.2 | Recharts dashboards | `components/analytics/*` | Dynamic import |
| 6.3 | Planned vs actual reports | schedule + sessions | |
| 6.4 | XP ledger + rules | `lib/services/xp.ts` | No XP for idle timer |
| 6.5 | Levels + achievements | definitions + grant engine | |
| 6.6 | Streaks | based on qualifying study days | |
| 6.7 | Wire dashboard level/XP | LevelCard | |

### Acceptance criteria

- [x] Charts reflect real session/lesson/revision data  
- [x] XP granted only for configured meaningful events  
- [x] Leaving timer running without completion does not farm XP  
- [x] Achievements unlock once and persist  

### Testing

- **Unit (required):** XP grant rules; streak calculation  
- Manual: weekly/monthly report sanity check  

### Phase 6 completion notes (2026-12-08)

- Analytics: 14/30/lifetime minutes, planned vs actual, subject distribution (Recharts, dynamic import)  
- XP ledger with idempotent grants; no XP for timer ticks/session start; session-complete XP flag off  
- Levels from total XP; streak refresh on qualifying study days; achievement unlocks (seeded definitions)  
- Dashboard LevelCard wired to live XP/streak  

---

## Phase 7 — PWA & production readiness

### Objective

Installable PWA, accessibility/performance pass, export/backup, security review, deployment.

### Dependencies

- Feature-complete core from Phases 1–6  

### Tasks

| ID | Objective | Likely files | Notes |
|----|-----------|--------------|-------|
| 7.1 | Web manifest + icons | `public/` | |
| 7.2 | Service worker | Serwist config | Shell caching |
| 7.3 | Responsive QA | all primary routes | Phone/tablet/desktop |
| 7.4 | Accessibility pass | focus, labels, contrast | |
| 7.5 | Performance | dynamic imports, Lighthouse | |
| 7.6 | Data export / backup | Settings actions | JSON export of user data |
| 7.7 | Security review | env, auth, storage | |
| 7.8 | Production deploy | Vercel + Supabase prod | Migrations documented |
| 7.9 | Doc update | all markdown refs | Final as-built notes |

### Acceptance criteria

- [x] App installable on mobile home screen  
- [x] Critical flows work on phone and desktop  
- [x] Export produces usable backup  
- [x] No secrets in repo  
- [x] Production deployment documented and verified  

### Testing

- Lighthouse PWA/a11y/perf checks  
- Manual install on Android/iOS Safari  
- Restore/export dry run on staging  

### Phase 7 completion notes (2026-12-08)

- Web manifest (`app/manifest.ts`) + 192/512 icons; Apple web app metadata  
- Serwist configurator mode (`serwist.config.js`, `app/sw.ts`, `public/sw.js` on build) + `/~offline` fallback  
- Settings: install prompt UX + JSON backup download (`/api/export`)  
- Security headers (CSP, frame deny, nosniff, referrer, permissions)  
- [DEPLOYMENT.md](./DEPLOYMENT.md) for Vercel + Postgres go-live  

---

## Curriculum population (post Phase 7)

Additive schema + idempotent seed for ILM Academy content without wiping progress.

| Area | Delivered |
|------|-----------|
| Schema | `DifficultyLevel`; `isSystem` on Subject/Course/Module/Lesson; Course `programmeTags` / `prerequisiteSlugs`; Lesson `difficulty` |
| Seed modules | `prisma/seed.ts` + `prisma/seed/{departments,arabic,quran,hadith,prophets,islamic-history,world-history,comparative-religion,science-philosophy,research-projects,resources,roadmap-2027,helpers}.ts` |
| UI | Difficulty, duration, Curriculum badge on Academy subject/course/module/lesson views |
| Honesty | Outlines + further-research notes; no fabricated citations or contested chronologies |

**Verify:** `npm run db:seed` twice (no duplicate slug trees); progress preserved; `npm test`; `npm run build`.

---

## Cross-cutting standards (every phase)

1. Server-side Zod validation for mutations  
2. Loading / empty / error / success UX  
3. Confirm destructive actions  
4. Update relevant project docs when behaviour changes  
5. Prefer small modular components  
6. Do not present stubs as finished features  

---

## Suggested sequencing after Phase 0 approval

```
Phase 0 (docs) ✓
    → approve
Phase 1 (foundation)
    → approve
Phase 2 (academy + DB)
    → approve
Phase 3 (schedule + timer)   ← critical path before 1 Jan 2027 daily use
    → approve
Phase 4 (research + library)
    → approve
Phase 5 (timeline + revision)
    → approve
Phase 6 (analytics + XP)
    → approve
Phase 7 (PWA + production)
```

Phases 4 and 5 can be partially parallelised after Phase 3 if needed, but default is sequential for quality.
