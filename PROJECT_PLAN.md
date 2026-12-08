# ILM Academy — Project Plan

**Application:** ILM Academy  
**Tagline:** Learn. Research. Discover.  
**Programme start:** 1 January 2027  
**Timezone (default):** Europe/London  
**Audience:** Personal lifelong learning and academic research platform  

This document is the product reference for ILM Academy. Implementation follows phased gates: complete and approve each phase before starting the next.

---

## 1. Vision

ILM Academy is a personal platform for systematic study, time management, academic research, reference management, and lifelong knowledge building.

It supports study across:

1. Arabic language  
2. Quran recitation, Tajweed, translation, and Tafsir  
3. Hadith and Hadith sciences  
4. Prophets and messengers (Adam (AS) through Muhammad ﷺ)  
5. Islamic history  
6. World history and ancient civilisations  
7. Comparative religions  
8. Archaeology and anthropology  
9. Science, astronomy, and cosmology  
10. Philosophy and critical thinking  

The product must be a real, persistent application — not a static dashboard prototype.

---

## 2. Product principles

- **Quality over speed** — ship reliable modules phase by phase  
- **Mobile-first** — phone and PWA first; desktop optimised for research and reading  
- **Truthful data** — no invented Quranic citations, Hadith authenticity claims, or contested historical dates  
- **Meaningful progress** — reward completed learning, revision, and research; not idle timers  
- **Modular architecture** — reusable components, clear domain services, expandable schema  
- **No fake completeness** — empty states and stubs must not pretend to be finished features  

---

## 3. Non-goals (initial MVP and near-term)

- AI as a dependency for core workflows (AI is a future phase)  
- Automatic prayer-time scheduling (manual schedules first; API later)  
- Multi-tenant organisations, teams, or public course marketplace  
- Social feeds, public profiles, or community forums  
- Native iOS/Android apps (PWA covers installable mobile)  
- Invented seed content for prophetic timelines or disputed history  

---

## 4. Platform requirements

| Capability | Requirement |
|------------|-------------|
| Devices | Desktop, tablet, mobile |
| Install | PWA |
| Themes | Dark (default) and light |
| Auth | Authenticated personal account |
| Data | PostgreSQL persistence for all primary actions |
| Offline | Progressive enhancement via PWA (Phase 7) |

---

## 5. Application modules

### Module 1 — Dashboard

Answers three questions:

1. What should I study today?  
2. How much have I studied?  
3. What should I do next?  

Displays welcome, programme day count, daily target vs actual study, completion percentage, today’s timetable, weekly stats, subject distribution, learning level, active research project, revision reminders, and quick actions (start studying, continue lesson, add note, open schedule, start revision, create research project).

### Module 2 — Schedule & time management

Daily, weekly, and monthly calendars; recurring and custom activities; drag-and-drop; planned vs actual duration; statuses (completed, pending, missed, rescheduled); reminders; daily/weekly targets; rest days; configurable programme start and timezone.

**Defaults (configurable):**

- Programme start: 1 January 2027  
- Timezone: Europe/London  
- Daily target: 180 minutes  
- Weekly target: 18 hours  
- Six study days + one lighter/rest day  

### Module 3 — Study timer

Modes: Stopwatch, Pomodoro 25/5, Deep Work 50/10, Custom.

Controls: start, pause, resume, stop, reset; session recovery after refresh; subject/course/module/lesson selection; optional research association; session notes.

Elapsed time must be calculated from timestamps (not a naive JS counter). Paused time must not count toward study duration. Prevent duplicate active sessions.

### Module 4 — Learning Academy

Hierarchy: **Subject → Course → Module → Lesson → Activities**.

Lessons support objectives, content, readings, references, attachments, notes, vocabulary, exercises, quizzes, estimated/actual duration, completion, and progress.

**Academic departments (seed shells):**

- A. Arabic Academy  
- B. Quran Academy  
- C. Hadith Academy  
- D. Prophets & Messengers (profiles for the 25 Quranic prophets; no invented dates)  
- E. Islamic History  
- F. World History  
- G. Comparative Religion  
- H. Science & Philosophy  

### Module 5 — Research Laboratory

Structured projects: title, main question, objectives, methodology, subquestions, related subjects, Quranic/Hadith/scholarly/academic/historical/archaeological/scientific evidence sections, notes, findings, contradictions, unanswered questions, conclusion, bibliography.

Workflow: Idea → Planned → Researching → Analysis → Drafting → Completed.

Source management with types and verification status so religious text, evidence, interpretation, and speculation stay distinguishable.

### Module 6 — Timeline Explorer

Interactive timeline across prophets, Islamic history, world history, civilisations, religious history, and scientific discoveries. Events support approximate/disputed/unknown dating, locations, people, civilisations, references, and research links.

### Module 7 — Knowledge Library

Personal knowledge management: notes, notebooks/folders, tags, categories, attachments, TipTap rich text, internal links, backlinks, related concepts, sources, and full-text search.

### Module 8 — Revision Centre

Flashcards, vocabulary, Quran/Hadith/history revision, quizzes, assessments, revision history, and spaced repetition (initial intervals: 1 → 3 → 7 → 14 → 30 days, adaptive by answer quality).

### Module 9 — Analytics

Daily/weekly/monthly/lifetime study hours, subject distribution, planned vs actual, curriculum and research progress, revision and quiz performance, consistency, weekly/monthly reports.

### Module 10 — Gamification

XP, levels, achievements, milestones, streaks. XP only for meaningful activity (completed lessons, assessments, revision, research progress) — not for leaving the timer running.

### Module 11 — Settings

Profile, account, theme, timezone, targets, schedule preferences, notifications, data export, backup/restore, PWA settings.

---

## 6. Technology stack (summary)

| Layer | Choice |
|-------|--------|
| Frontend | Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Lucide React |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Calendar | FullCalendar |
| Editor | TipTap |
| Backend | Next.js Server Actions + domain services |
| ORM / DB | Prisma + PostgreSQL (Supabase-hosted) |
| Auth | Auth.js v5 + Prisma Adapter |
| Storage | Supabase Storage |
| Hosting | Vercel |
| PWA | Serwist (or equivalent) in Phase 7 |
| Themes | `next-themes` + CSS variables |

See [ARCHITECTURE.md](./ARCHITECTURE.md) and [DECISIONS.md](./DECISIONS.md) for rationale.

---

## 7. Development phases

| Phase | Focus | Gate |
|-------|-------|------|
| **0** | Planning documents (this set) | Docs reviewed |
| **1** | Foundation & UI (shell, auth, dashboard UI) | Approval before Phase 2 |
| **2** | Database & Learning Academy | Approval before Phase 3 |
| **3** | Schedule & Study Timer | Approval before Phase 4 |
| **4** | Research & Knowledge Management | Approval before Phase 5 |
| **5** | Timeline & Revision Centre | Approval before Phase 6 |
| **6** | Analytics & Gamification | Approval before Phase 7 |
| **7** | PWA & production readiness | Production go-live |

**Per-phase workflow:**

1. Explain what will be built  
2. Implement  
3. Test  
4. Fix problems  
5. Verify acceptance criteria  
6. Update project documentation  
7. Wait for approval before the next major phase  

Detailed tasks: [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md).

---

## 8. Engineering quality bar

Every primary action must:

- Persist to the database  
- Validate on the server (Zod)  
- Show loading, empty, error, and success states  
- Confirm before destructive actions  
- Respect authentication and user ownership  
- Remain accessible and responsive  

Tests are required for timer calculations, progress tracking, scheduling logic, and spaced-repetition scheduling.

---

## 9. AI features (future)

Architecture must allow later integration without redesign. Candidates: daily study assistant, research assistant, summarisation, question/flashcard generation, vocabulary help, knowledge connections, weekly recommendations.

**Hard rules for any future AI:**

- Must not invent Quranic references, Hadith authenticity, historical evidence, or citations  
- All AI-generated claims must be labelled until independently verified  

---

## 10. Related documents

| Document | Purpose |
|----------|---------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Technical architecture |
| [DATABASE_DESIGN.md](./DATABASE_DESIGN.md) | Schema and relationships |
| [UI_UX_SPECIFICATION.md](./UI_UX_SPECIFICATION.md) | Screens, tokens, navigation |
| [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md) | Phased tasks and acceptance criteria |
| [DECISIONS.md](./DECISIONS.md) | Architecture decision records |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Production deployment checklist |

---

## 11. Success definition

ILM Academy succeeds when it is a polished, reliable, mobile-first personal learning and research platform that:

- Organises the full academic curriculum hierarchy  
- Tracks real study time accurately  
- Supports structured research and source discipline  
- Builds a connected knowledge library  
- Surfaces clear daily guidance on the dashboard  
- Remains maintainable for lifelong use starting 1 January 2027  
