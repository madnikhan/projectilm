# ILM Academy — Database Design

PostgreSQL schema design for Prisma. **Phase 2 implemented** — see `prisma/schema.prisma` and `prisma/migrations/`. This document remains the design contract.

Companion: [ARCHITECTURE.md](./ARCHITECTURE.md), [DECISIONS.md](./DECISIONS.md).

---

## 1. Design principles

- **User ownership:** every domain entity has `userId` (except global catalog enums/achievements definitions)  
- **No unnecessary duplication:** progress derived from sessions/lesson status where possible; store rollups only when needed for performance  
- **Timestamps:** `createdAt`, `updatedAt` on all mutable entities  
- **Soft rules for contested history:** timeline dates carry precision/confidence — never invent certainty  
- **Cascade carefully:** deleting a Course deletes Modules/Lessons; deleting a User deletes owned data  
- **Single active study session** enforced at the database level  

---

## 2. Entity-relationship overview

```
User
 ├── UserPreferences
 ├── StudyGoals
 ├── Subject → Course → Module → Lesson → LessonActivity
 ├── LessonProgress
 ├── ScheduleActivity
 ├── DailyTask
 ├── StudySession
 ├── ResearchProject → ResearchQuestion / ResearchNote / ResearchFinding
 ├── Source
 ├── KnowledgeNote → NoteConnection
 ├── Flashcard → ReviewHistory
 ├── Quiz → QuizAttempt
 ├── TimelineEvent
 ├── Attachment
 ├── XpLedger
 └── UserAchievement → Achievement
```

---

## 3. Enums

```prisma
enum ThemeMode {
  SYSTEM
  LIGHT
  DARK
}

enum ActivityStatus {
  PENDING
  COMPLETED
  MISSED
  RESCHEDULED
  CANCELLED
}

enum StudySessionStatus {
  RUNNING
  PAUSED
  COMPLETED
  CANCELLED
}

enum TimerMode {
  STOPWATCH
  POMODORO
  DEEP_WORK
  CUSTOM
}

enum LessonProgressStatus {
  NOT_STARTED
  IN_PROGRESS
  COMPLETED
}

enum ResearchStatus {
  IDEA
  PLANNED
  RESEARCHING
  ANALYSIS
  DRAFTING
  COMPLETED
}

enum SourceType {
  PRIMARY_SOURCE
  ACADEMIC_PUBLICATION
  SCHOLARLY_INTERPRETATION
  HISTORICAL_EVIDENCE
  SECONDARY_SOURCE
  UNVERIFIED_CLAIM
}

enum VerificationStatus {
  UNVERIFIED
  VERIFIED
  DISPUTED
  REJECTED
}

enum DatePrecision {
  EXACT
  APPROXIMATE
  DISPUTED
  UNKNOWN
}

enum TimelineCategory {
  PROPHETS
  ISLAMIC_HISTORY
  WORLD_HISTORY
  ANCIENT_CIVILISATIONS
  RELIGIOUS_HISTORY
  SCIENTIFIC_DISCOVERIES
}

enum AttachmentEntityType {
  LESSON
  RESEARCH_PROJECT
  RESEARCH_NOTE
  KNOWLEDGE_NOTE
  SOURCE
  TIMELINE_EVENT
}

enum ReviewRating {
  AGAIN
  HARD
  GOOD
  EASY
}

enum XpReason {
  LESSON_COMPLETED
  ACTIVITY_COMPLETED
  QUIZ_PASSED
  REVIEW_COMPLETED
  RESEARCH_MILESTONE
  STREAK_BONUS
  MANUAL_ADJUSTMENT
}
```

---

## 4. Identity & preferences

### User (Auth.js compatible + profile)

```prisma
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  passwordHash  String?   // if credentials provider
  totalXp       Int       @default(0)
  level         Int       @default(1)
  currentStreak Int       @default(0)
  longestStreak Int       @default(0)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  accounts      Account[]
  sessions      Session[]
  preferences   UserPreferences?
  studyGoals    StudyGoals?
  // ... all owned relations
}
```

Auth.js models `Account`, `Session`, `VerificationToken` follow the official Prisma adapter schema.

### UserPreferences

| Field | Type | Notes |
|-------|------|-------|
| userId | FK unique | 1:1 |
| theme | ThemeMode | default DARK |
| timezone | String | default `Europe/London` |
| locale | String | default `en-GB` |
| programmeStartDate | Date | default 2027-01-01 |
| weekStartsOn | Int | 0–6; default Monday=1 |
| restDayOfWeek | Int | lighter/rest day |
| notificationsEnabled | Boolean | |
| pwaInstallDismissed | Boolean | |

### StudyGoals

| Field | Type | Notes |
|-------|------|-------|
| userId | FK unique | 1:1 |
| dailyTargetMinutes | Int | default 180 |
| weeklyTargetMinutes | Int | default 1080 (18h) |
| studyDaysMask | Int or Boolean[] | six study days configurable |

---

## 5. Learning Academy

### Subject

| Field | Type | Notes |
|-------|------|-------|
| id | cuid | |
| userId | FK | |
| name | String | |
| slug | String | unique per user |
| description | String? | |
| departmentCode | String? | A–H mapping |
| sortOrder | Int | |
| color | String? | optional accent |
| icon | String? | lucide key |
| isSystem | Boolean | seeded curriculum vs user-created |

**Unique:** `(userId, slug)`  
**Index:** `(userId, sortOrder)`

### Course

Belongs to Subject. Fields: name, slug, description, sortOrder, estimatedMinutes, isArchived, `isSystem`, optional `difficulty` (`BEGINNER` \| `INTERMEDIATE` \| `ADVANCED`), `programmeTags` (e.g. `2027-Q1`), `prerequisiteSlugs` (stable course slugs in the same subject).

**Cascade:** Subject delete → Courses.

### Module

Belongs to Course. Same pattern: name, slug, description, sortOrder, `isSystem`.

### Lesson

Belongs to Module.

| Field | Type | Notes |
|-------|------|-------|
| objectives | String? / Json | learning objectives |
| content | Json? | TipTap JSON |
| estimatedMinutes | Int? | |
| difficulty | DifficultyLevel? | optional |
| isSystem | Boolean | seeded curriculum flag |
| sortOrder | Int | |
| status defaults via LessonProgress | | |

### LessonActivity

Belongs to Lesson. Types: reading, exercise, quiz_link, vocabulary, custom. Fields: title, content, sortOrder, estimatedMinutes, isRequired.

### LessonProgress

| Field | Type | Notes |
|-------|------|-------|
| userId | FK | |
| lessonId | FK | |
| status | LessonProgressStatus | |
| actualMinutes | Int | rolled from sessions |
| completedAt | DateTime? | |

**Unique:** `(userId, lessonId)`

### ProphetProfile (specialisation)

Optional 1:1 or tagged Course/Subject content for the 25 Quranic prophets:

| Field | Notes |
|-------|-------|
| name | |
| quranicReferences | text/json — user-entered only |
| hadithReferences | |
| tafsirReferences | |
| narrative | TipTap JSON |
| historicalContext | |
| relatedLocations | |
| relatedCivilisations | |
| researchQuestions | |
| notes | |
| sources | relation to Source |

Do **not** seed invented chronological dates.

---

## 6. Schedule & tasks

### ScheduleActivity

| Field | Type | Notes |
|-------|------|-------|
| userId | FK | |
| title | String | |
| description | String? | |
| subjectId | FK? | |
| courseId | FK? | |
| lessonId | FK? | |
| startsAt | DateTime | instance or series anchor |
| endsAt | DateTime | |
| plannedMinutes | Int | |
| actualMinutes | Int? | filled from sessions |
| status | ActivityStatus | |
| isRecurring | Boolean | |
| recurrenceRule | String? | iCal RRULE or simplified JSON |
| recurrenceEndsAt | DateTime? | |
| timezone | String | copy from preferences at create |
| reminderMinutesBefore | Int? | |

**Indexes:** `(userId, startsAt)`, `(userId, status)`

### DailyTask

Lightweight checklist items for a calendar day (may mirror schedule activities or stand alone).

| Field | Type |
|-------|------|
| userId | FK |
| date | Date |
| title | String |
| isCompleted | Boolean |
| scheduleActivityId | FK? |
| sortOrder | Int |

**Unique optional:** `(userId, date, scheduleActivityId)` when linked.

---

## 7. Study sessions (timer)

### StudySession

| Field | Type | Notes |
|-------|------|-------|
| userId | FK | |
| status | StudySessionStatus | |
| timerMode | TimerMode | |
| focusMinutes | Int? | configured focus length |
| breakMinutes | Int? | |
| startedAt | DateTime | wall-clock start |
| endedAt | DateTime? | |
| pausedMs | Int | cumulative pause duration |
| lastPausedAt | DateTime? | for recovery |
| activeMs | Int? | final computed active duration on complete |
| subjectId | FK? | |
| courseId | FK? | |
| moduleId | FK? | |
| lessonId | FK? | |
| researchProjectId | FK? | |
| scheduleActivityId | FK? | |
| notes | String? | |
| clientSessionKey | String? | idempotency / duplicate prevention |

**Constraints:**

- Partial unique index: one row per user where `status IN ('RUNNING','PAUSED')`  
- Check: `endedAt IS NULL OR endedAt >= startedAt`  
- **Index:** `(userId, startedAt)`, `(userId, status)`

**Active duration formula (service layer):**

```
if RUNNING:  now - startedAt - pausedMs
if PAUSED:   lastPausedAt - startedAt - pausedMs
if COMPLETED: activeMs (frozen) or endedAt - startedAt - pausedMs
```

Paused time never counts toward study analytics.

---

## 8. Research Laboratory

### ResearchProject

| Field | Type |
|-------|------|
| title | String |
| mainQuestion | String |
| objectives | String? / Json |
| methodology | String? |
| status | ResearchStatus |
| relatedSubjectIds | relation M:N or JSON |
| conclusion | TipTap JSON? |
| sortOrder / dates | |

Sections can be TipTap JSON fields or child entities:

### ResearchQuestion

Subquestions linked to project; sortOrder; status.

### ResearchNote

Notes with TipTap content; optional tags; linked project.

### ResearchFinding

Finding text; category (evidence type); linked sources; verificationStatus.

### Source

| Field | Type | Notes |
|-------|------|-------|
| title | String | |
| author | String? | |
| publisher | String? | |
| publishedAt | DateTime? / String | flexible for historical pubs |
| url | String? | |
| isbn | String? | |
| doi | String? | |
| pageNumbers | String? | |
| sourceType | SourceType | |
| verificationStatus | VerificationStatus | |
| researchProjectId | FK? | |
| notes | String? | |

**Index:** `(userId, sourceType)`, `(userId, researchProjectId)`

Distinguish scripture, historical evidence, scholarly interpretation, and speculation via `sourceType` + `verificationStatus`.

---

## 9. Knowledge Library

### KnowledgeNote

| Field | Type | Notes |
|-------|------|-------|
| title | String | |
| slug | String | unique per user |
| content | Json | TipTap |
| folderPath | String? | or notebookId FK |
| tags | String[] | Postgres array |
| category | String? | |
| isPinned | Boolean | |
| searchVector | Unsupported("tsvector")? | Phase 4+ |

### NoteConnection

| Field | Type | Notes |
|-------|------|-------|
| fromNoteId | FK | |
| toNoteId | FK | |
| label | String? | e.g. "related", "supports" |

**Unique:** `(fromNoteId, toNoteId)`  
Backlinks = reverse query on `toNoteId`.

Optional links from notes to Lesson, ResearchProject, TimelineEvent, Source via join tables or polymorphic `NoteReference`.

---

## 10. Timeline Explorer

### TimelineEvent

| Field | Type | Notes |
|-------|------|-------|
| title | String | |
| description | String? / Json | |
| startDate | DateTime? | null if UNKNOWN |
| endDate | DateTime? | |
| datePrecision | DatePrecision | |
| dateConfidence | Int? | 0–100 optional |
| dateNote | String? | “disputed; see sources” |
| category | TimelineCategory | |
| periodLabel | String? | e.g. “Abbasid” |
| location | String? | |
| relatedPeople | String[] | |
| relatedCivilisations | String[] | |
| researchProjectId | FK? | |

**Indexes:** `(userId, category)`, `(userId, startDate)`

Never require exact dates for prophetic entries.

---

## 11. Revision Centre

### Flashcard

| Field | Type | Notes |
|-------|------|-------|
| front | String / Json | |
| back | String / Json | |
| deck | String? | Arabic vocab, Quran, etc. |
| tags | String[] | |
| subjectId | FK? | |
| lessonId | FK? | |
| intervalDays | Int | SRS current interval |
| easeFactor | Float | optional SM-2 style |
| dueAt | DateTime | |
| repetitions | Int | |

### ReviewHistory

| Field | Type |
|-------|------|
| flashcardId | FK |
| reviewedAt | DateTime |
| rating | ReviewRating |
| intervalBefore | Int |
| intervalAfter | Int |

**Initial interval ladder:** 1 → 3 → 7 → 14 → 30 days (adapt by rating in `srs` service).

### Quiz / QuizAttempt

Quiz belongs to Lesson or standalone; questions as JSON or `QuizQuestion` rows. Attempts store score, startedAt, completedAt, answers JSON.

---

## 12. Gamification

### Achievement

Global definition: code, title, description, icon, xpReward, criteria JSON.

### UserAchievement

| Field | Notes |
|-------|-------|
| userId + achievementId | unique |
| earnedAt | |
| meta | JSON optional |

### XpLedger

Append-only audit of XP:

| Field | Notes |
|-------|------|
| userId | |
| amount | Int (can be negative for adjustment) |
| reason | XpReason |
| refType / refId | polymorphic reference |
| createdAt | |

**Rule:** Do not award XP merely because a timer is running. Award on lesson completion, quiz pass, review completion, research status milestones, streak bonuses.

---

## 13. Attachments

### Attachment

| Field | Type | Notes |
|-------|------|-------|
| userId | FK | |
| entityType | AttachmentEntityType | |
| entityId | String | |
| fileName | String | |
| mimeType | String | |
| sizeBytes | Int | |
| storagePath | String | Supabase path |
| createdAt | | |

**Index:** `(entityType, entityId)`, `(userId)`

Application-level check that `entityId` belongs to `userId`. Prefer this single table over many join tables for MVP; revisit if integrity becomes painful.

---

## 14. Cascading behaviour

| Parent deleted | Children |
|----------------|----------|
| User | All owned rows (Cascade) |
| Subject | Courses → Modules → Lessons → Activities |
| Course | Modules → … |
| Module | Lessons → … |
| Lesson | Activities, LessonProgress |
| ResearchProject | Questions, Notes, Findings (Sources optionally setNull or cascade) |
| KnowledgeNote | NoteConnections where from/to |
| Flashcard | ReviewHistory |

ScheduleActivity: on Lesson delete → `lessonId` SetNull.

---

## 15. Indexing strategy

| Area | Indexes |
|------|---------|
| Sessions | `(userId, startedAt DESC)`, partial unique active session |
| Schedule | `(userId, startsAt)`, `(userId, status)` |
| Lessons | `(moduleId, sortOrder)`, `(userId, slug)` patterns |
| Notes | `(userId, updatedAt DESC)`, GIN on tags; tsvector later |
| Sources | `(userId, researchProjectId)` |
| Timeline | `(userId, startDate)`, `(userId, category)` |
| Flashcards | `(userId, dueAt)` for SRS queue |

---

## 16. Validation (application + DB)

- Zod mirrors enums and required fields at Server Action boundary  
- DB: non-null FKs, uniques, check constraints for time ranges  
- Email unique on User  
- Slugs unique per user for Subject, Course, KnowledgeNote  

---

## 17. Seed strategy

Curriculum seed (`prisma/seed.ts` + `prisma/seed/*`), idempotent by stable slugs:

1. Demo user (personal-app pattern) + preferences/goals  
2. Subjects A–H with `isSystem: true`  
3. Full department curricula: courses → modules → lessons → activities (honest outlines; “requires further research” where incomplete)  
4. Quran: 22 Surah courses + Remaining Surahs catalogue (not 90 empty modules)  
5. Prophets: one course × 25 modules + parallel `ProphetProfile` enrichment — **no invented dates**  
6. 18 `ResearchProject` starters (`IDEA`/`PLANNED`, no conclusions) + questions  
7. `Source` resource catalog (`VERIFIED` URLs) — no invented ISBNs  
8. KnowledgeNotes `Programme/2027` Q1–Q4 roadmap  
9. Achievement definitions (global)  
10. **Never** update/delete `LessonProgress`, study sessions, user notes, or non-system entities  

Re-run: `npm run db:seed`.

---

## 18. Proposed Prisma model list (final)

**Auth:** User, Account, Session, VerificationToken  

**Prefs:** UserPreferences, StudyGoals  

**Academy:** Subject, Course, Module, Lesson, LessonActivity, LessonProgress, ProphetProfile  

**Time:** ScheduleActivity, DailyTask, StudySession  

**Research:** ResearchProject, ResearchQuestion, ResearchNote, ResearchFinding, Source  

**Knowledge:** KnowledgeNote, NoteConnection  

**Timeline:** TimelineEvent  

**Revision:** Flashcard, ReviewHistory, Quiz, QuizAttempt  

**Progress / XP:** ProgressRecord (optional daily rollup), XpLedger, Achievement, UserAchievement  

**Files:** Attachment  

`ProgressRecord` (optional): per-user per-day aggregate of study minutes for fast dashboard queries; rebuilt from StudySession if corrupted.

---

## 19. Future expansions

- Full-text search vectors and trigram indexes  
- Soft-delete (`deletedAt`) for notes/sources  
- Prayer-time external calendar feed table  
- AI generation audit table (`AiGeneration`)  
- Multi-device sync conflict metadata  

Schema should not require breaking changes for these if extension tables are used.
