# ILM Academy — UI/UX Specification

Screen inventory, visual system, and interaction patterns for ILM Academy.

Primary visual reference: ILM Learning Dashboard mock (gold on charcoal, bottom nav). Secondary references inform Timer, Academy hierarchy, Knowledge Library, and LMS card patterns — remapped into the ILM design system.

---

## 1. Design principles

- Premium academic / knowledge-management feel  
- Mobile-first; desktop optimised for research and reading  
- Minimal visual clutter; restrained motion  
- Dark theme default; light theme fully supported  
- One clear job per section  
- No fake “completed” UI for unfinished features — use honest empty states  

---

## 2. Visual identity

### Brand

- **Name:** ILM Academy  
- **Tagline:** Learn · Research · Discover.  
- **Logo:** Line-art open book mark + wordmark (gold on dark)  

### Colour tokens

| Token | Dark (default) | Light | Usage |
|-------|----------------|-------|-------|
| `--background` | `#0F1115` | `#F7F6F3` | Page background |
| `--foreground` | `#F5F2EB` | `#1A1C1F` | Primary text (warm white / ink) |
| `--card` | `#171A21` | `#FFFFFF` | Surfaces |
| `--muted` | `#8B909A` | `#5C6370` | Secondary text |
| `--border` | `#2A2F3A` | `#E2E0DA` | Soft borders |
| `--primary` | `#D4AF37` | `#B8942D` | Gold accents, CTAs |
| `--primary-foreground` | `#0F1115` | `#0F1115` | Text on gold |
| `--success` | `#2ECC71` / emerald | Same family | Completion, progress |
| `--destructive` | Muted red | Muted red | Errors, stop |
| `--ring` | Gold focus ring | Gold focus ring | Focus visibility |

Avoid purple-on-white defaults, heavy multi-layer shadows, and excessive gradients. Hero imagery (e.g. atmospheric mosque) is allowed on the dashboard header only; keep module screens calmer.

### Typography

Prefer distinctive but readable academic fonts (not Inter/Roboto/Arial as the sole stack):

- **Display / greeting:** elegant sans or refined serif for large greetings only  
- **UI / body:** clean humanist sans for dense UI  
- Scale: 12 / 14 / 16 / 18 / 24 / 32; greeting up to ~28–32 on mobile  

### Elevation & shape

- Card radius: **16–20px**  
- Soft 1px borders; subtle shadow only when needed for separation  
- Bottom nav and sidebar: solid surfaces, no glassmorphism overload  

### Motion

2–3 intentional motions max on primary flows:

1. Progress ring fill  
2. Schedule row status transitions  
3. Page/section fade or gentle slide on navigation  

No decorative looping animations.

### Icons

Lucide React throughout. Bottom nav: Home, Calendar, Timer, BookOpen (Academy), LayoutGrid (More). Active state uses gold tint.

---

## 3. Navigation

### Mobile — bottom navigation

| Item | Route | Notes |
|------|-------|-------|
| Home | `/` | Dashboard |
| Schedule | `/schedule` | Calendar |
| Timer | `/timer` | Focus timer |
| Academy | `/academy` | Curriculum |
| More | `/more` | Secondary modules hub |

Safe-area padding for notched devices. Hide bottom nav on immersive timer focus mode optional toggle — default: keep nav visible with Timer active.

### More hub

Icon grid linking to:

- Research Laboratory → `/research`  
- Timeline Explorer → `/timeline`  
- Knowledge Library → `/library`  
- Revision Centre → `/revision`  
- Analytics → `/analytics`  
- Settings → `/settings`  

### Desktop — collapsible sidebar

All modules listed (primary + secondary). Collapse to icon rail. Main content max-width for reading (~720–960px) on library/lesson; fluid for calendar/analytics.

### Top chrome (mobile dashboard)

- Brand mark + “ILM Academy”  
- Notifications (future; can be disabled/hidden until Phase 6+)  
- Avatar / profile menu → Settings  

---

## 4. Screen inventory

### 4.1 Login (`/login`)

| | |
|--|--|
| **Purpose** | Authenticate personal user |
| **Layout** | Centered card on branded dark background |
| **Components** | Logo, email/password or magic-link form, submit, error alert |
| **Interactions** | Validate → Auth.js → redirect to `/` |
| **Mobile** | Full-width padded card |
| **Desktop** | Narrow centered column |

### 4.2 Dashboard (`/`)

| | |
|--|--|
| **Purpose** | Answer: study today / studied so far / do next |
| **Layout** | Vertical stack matching primary mock |
| **Components** | Header (brand, greeting “Assalamu Alaikum, {name}”, programme day pill), Daily Progress (ring %, minutes, tasks), Today’s Schedule (timeline list with status badges), Continue Studying CTA (gold), Weekly Study + Level cards, Active Research strip, Revision reminders, Quick actions |
| **Interactions** | Tap schedule item → lesson/timer; Continue → resume in-progress; quick actions navigate |
| **Mobile** | Single column; bottom nav |
| **Desktop** | Same hierarchy in wider grid (stats side-by-side); sidebar |

Empty states: “No activities scheduled for today”, “No active research project”.

### 4.3 Schedule (`/schedule`)

| | |
|--|--|
| **Purpose** | Plan and adjust study time |
| **Layout** | Toolbar (day/week/month) + FullCalendar + detail drawer/sheet |
| **Components** | View switcher, “Add activity” FAB/button, event chips by status colour, edit sheet (RHF form) |
| **Interactions** | Create/edit/delete; drag-and-drop reschedule; mark complete/missed; recurrence editor |
| **Mobile** | Day view default; bottom sheet editor |
| **Desktop** | Week/month default; side panel editor |

### 4.4 Timer (`/timer`)

| | |
|--|--|
| **Purpose** | Run accurate focus sessions |
| **Layout** | Mode selector; large circular progress; context selectors; controls |
| **Components** | Mode tabs (Stopwatch / Pomodoro / Deep Work / Custom), ring, FOCUS label + time, task/subject chip, daily target bar, pause/resume/stop/reset, session notes field |
| **Interactions** | Start creates DB session; pause updates `pausedMs`; stop finalises; refresh restores session |
| **Mobile** | Full-viewport focus composition |
| **Desktop** | Centered panel + right context (subject/lesson pickers) |

Accent: gold/emerald for ILM consistency (coral from secondary refs optional for “running” state only).

### 4.5 Academy index (`/academy`)

| | |
|--|--|
| **Purpose** | Browse subjects / departments |
| **Layout** | List or card grid of subjects with progress |
| **Components** | Subject cards, progress bars, search/filter, “Add subject” |
| **Interactions** | Open subject; reorder (later); create/edit |
| **Mobile** | Vertical list/cards |
| **Desktop** | Multi-column grid |

### 4.6 Subject / Course / Module drill-down

| | |
|--|--|
| **Purpose** | Navigate hierarchy |
| **Layout** | Breadcrumbs + children list with progress |
| **Components** | Progress ring/bar, play/continue, hide/show details, add child |
| **Mobile** | Stacked drill-down |
| **Desktop** | Optional split pane: tree left, detail right |

### 4.7 Lesson (`/academy/lessons/[lessonId]`)

| | |
|--|--|
| **Purpose** | Learn and complete a lesson |
| **Layout** | Title, objectives, TipTap content, materials, activities, notes |
| **Components** | Section accordion, attachment list, mark complete, “Start timer for lesson” |
| **Interactions** | Edit (owner), complete, attach files, open linked quiz |
| **Mobile** | Single column sections |
| **Desktop** | Content + sticky outline / notes side panel |

### 4.8 Prophet profile (Academy subset)

Dedicated layout for prophet profiles: references sections, narrative, locations, research questions, sources. Explicit “unknown / approximate” labelling where dates are absent.

### 4.9 More (`/more`)

| | |
|--|--|
| **Purpose** | Access secondary modules on mobile |
| **Layout** | 2-column icon grid |
| **Desktop** | Rarely used; sidebar already exposes links (page may redirect or mirror) |

### 4.10 Research list (`/research`)

| | |
|--|--|
| **Purpose** | Manage research projects |
| **Layout** | Filter by status + project cards |
| **Components** | Status chips (Idea→Completed), new project button |
| **Interactions** | Create, open, archive |

### 4.11 Research detail (`/research/[id]`)

| | |
|--|--|
| **Purpose** | Structured research workspace |
| **Layout** | Header + workflow stepper + sectioned forms |
| **Components** | TipTap sections, source table, findings list, bibliography |
| **Mobile** | Accordion sections |
| **Desktop** | Multi-column: outline | editor | sources |

### 4.12 Timeline (`/timeline`)

| | |
|--|--|
| **Purpose** | Explore historical events with honest dating |
| **Layout** | Filters + vertical timeline (mobile) / canvas (desktop) |
| **Components** | Category filters, event cards with precision badges (Exact / Approximate / Disputed / Unknown) |
| **Interactions** | Filter, open event, link to research |

### 4.13 Knowledge Library (`/library`)

| | |
|--|--|
| **Purpose** | PKM notes with links |
| **Layout** | Note list / folders + editor |
| **Components** | TipTap editor, tag input, backlinks panel, search, optional graph view (Phase 4+) |
| **Mobile** | List → full-screen editor; backlinks sheet |
| **Desktop** | Split: list | editor | backlinks/graph |

Wikilink-style `[[Note]]` UX inspired by secondary Obsidian reference; render as internal routes.

### 4.14 Revision Centre (`/revision`)

| | |
|--|--|
| **Purpose** | Spaced repetition and quizzes |
| **Layout** | Due queue summary + review session + decks |
| **Components** | Flashcard face flip, Again/Hard/Good/Easy controls, deck filters, quiz entry |
| **Mobile** | Full-screen card review |
| **Desktop** | Queue + card + stats |

### 4.15 Analytics (`/analytics`)

| | |
|--|--|
| **Purpose** | Learning insights and reports |
| **Layout** | Range selector + chart cards |
| **Components** | Recharts line/bar/donut; planned vs actual; subject distribution; consistency heatmap (optional) |
| **Mobile** | Stacked charts |
| **Desktop** | 2×2 / 3-column dashboard |

### 4.16 Settings (`/settings`)

| | |
|--|--|
| **Purpose** | Preferences and data control |
| **Layout** | Sectioned forms |
| **Sections** | Profile, theme, timezone, programme start, daily/weekly targets, schedule prefs, notifications, export/backup, PWA |
| **Mobile** | Stacked sections |
| **Desktop** | Side nav within settings + form |

### 4.17 Shared patterns

| Pattern | Behaviour |
|---------|-----------|
| Loading | Skeleton matching layout |
| Empty | Illustration-free calm message + primary CTA |
| Error | Inline alert + retry |
| Success | Toast |
| Destructive | Confirm dialog |
| Forms | React Hook Form + Zod; disable submit while pending |

---

## 5. Component map (feature-level)

```
components/
  layout/AppShell, Sidebar, BottomNav, TopHeader, MoreGrid
  dashboard/GreetingHeader, DailyProgressCard, ScheduleTimeline,
             WeeklyStatsCard, LevelCard, ActiveResearchCard,
             RevisionReminders, QuickActions, ContinueStudyingButton
  schedule/CalendarView, ActivityForm, ActivityStatusBadge
  timer/TimerRing, ModeSelector, SessionContextPickers, TimerControls
  academy/SubjectCard, HierarchyList, LessonViewer, ProphetProfileView
  research/ProjectCard, WorkflowStepper, SourceForm, FindingsList
  library/NoteEditor, BacklinksPanel, NoteList, GraphView
  revision/FlashcardReview, DeckList, QuizRunner
  analytics/StudyHoursChart, SubjectDistribution, PlannedVsActual
  shared/EmptyState, ConfirmDialog, PageHeader, ProgressRing
```

---

## 6. Responsive breakpoints

| Token | Width | Shell |
|-------|-------|-------|
| Mobile | `< 768px` | Bottom nav |
| Tablet | `768–1023px` | Bottom nav or compact sidebar |
| Desktop | `≥ 1024px` | Collapsible sidebar |

Touch targets ≥ 44px on mobile primary actions.

---

## 7. Accessibility

- Visible focus rings (gold)  
- Semantic headings per screen  
- Colour not sole status indicator (badges + icons/text)  
- `aria` labels on icon-only controls  
- Respect `prefers-reduced-motion`  
- Forms associate labels and errors  

---

## 8. Content tone

- Respectful Islamic greeting on dashboard when appropriate  
- Precise language for evidence (“approximate”, “disputed”, “unverified”)  
- No sensational or invented historical claims in UI copy or seeds  

---

## 9. Phase 1 UI scope

Phase 1 delivers:

- Design tokens + themes  
- AppShell (sidebar + bottom nav + More hub)  
- Auth login screen  
- Dashboard **UI** with empty/loading-friendly composition matching the primary mock  
- Placeholder routes for Schedule, Timer, Academy, More destinations  

Full data wiring for Academy/Schedule/Timer begins in Phases 2–3.
